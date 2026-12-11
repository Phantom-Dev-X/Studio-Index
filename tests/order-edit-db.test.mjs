// Run with a local PGlite installation: node tests/order-edit-db.test.mjs.
// Uses an isolated database, never the production project.
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const db = new PGlite();
await db.exec(`
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('test.uid', true), '')::uuid $$;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('test.role', true), '') $$;
CREATE TABLE public.orders (id int PRIMARY KEY, seller_id uuid NOT NULL, order_status text NOT NULL DEFAULT 'pending', payment_status text NOT NULL DEFAULT 'pending', delivery_fee numeric, total_amount numeric NOT NULL, sales_counted boolean NOT NULL DEFAULT false, sales_counted_date date);
CREATE TABLE public.daily_sales (seller_id uuid, sales_date date, total_sales numeric, updated_at timestamptz DEFAULT now(), PRIMARY KEY (seller_id, sales_date));
-- Represents the production trigger's total handling on payment transitions.
CREATE FUNCTION public.test_paid() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.payment_status = 'paid' AND OLD.payment_status <> 'paid' THEN
   NEW.sales_counted := true; NEW.sales_counted_date := '2026-01-01';
   INSERT INTO public.daily_sales(seller_id,sales_date,total_sales) VALUES(NEW.seller_id,NEW.sales_counted_date,NEW.total_amount)
   ON CONFLICT(seller_id,sales_date) DO UPDATE SET total_sales=public.daily_sales.total_sales+EXCLUDED.total_sales;
 ELSIF OLD.payment_status = 'paid' AND NEW.payment_status <> 'paid' THEN
   UPDATE public.daily_sales SET total_sales=total_sales-OLD.total_amount WHERE seller_id=OLD.seller_id AND sales_date=OLD.sales_counted_date;
   NEW.sales_counted := false; NEW.sales_counted_date := NULL;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER on_order_paid BEFORE UPDATE OF payment_status ON public.orders
 FOR EACH ROW WHEN (OLD.payment_status IS DISTINCT FROM NEW.payment_status AND (OLD.payment_status='paid' OR NEW.payment_status='paid')) EXECUTE FUNCTION public.test_paid();
`);
await db.exec(await readFile(new URL('../supabase/migrations/20261211134847_fix_order_editing.sql', import.meta.url), 'utf8'));
await db.exec("CREATE TRIGGER trigger_protect_order_status BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.protect_order_status()");
const owner = '11111111-1111-1111-1111-111111111111';
const other = '22222222-2222-2222-2222-222222222222';
await db.exec(`INSERT INTO public.orders(id,seller_id,total_amount) VALUES(1,'${owner}',100); SELECT set_config('test.uid','${owner}',false); SELECT set_config('test.role','authenticated',false);`);
const row = async () => (await db.query('SELECT * FROM public.orders WHERE id=1')).rows[0];
const sales = async () => Number((await db.query('SELECT total_sales FROM public.daily_sales')).rows[0].total_sales);
await db.exec("UPDATE public.orders SET order_status='processing' WHERE id=1");
assert.equal((await row()).order_status, 'processing');
await db.exec(`SELECT set_config('test.uid','${other}',false)`);
await assert.rejects(db.exec("UPDATE public.orders SET order_status='shipped' WHERE id=1"), /owning seller/);
await db.exec(`SELECT set_config('test.uid','${owner}',false)`);
await db.exec("UPDATE public.orders SET delivery_fee=10,payment_status='paid' WHERE id=1");
assert.equal(Number((await row()).total_amount),110); assert.equal(await sales(),110);
await db.exec('UPDATE public.orders SET delivery_fee=20 WHERE id=1');
assert.equal(Number((await row()).total_amount),120); assert.equal(await sales(),120);
await db.exec("UPDATE public.orders SET delivery_fee=5,payment_status='pending' WHERE id=1");
assert.equal(Number((await row()).total_amount),105); assert.equal(await sales(),0);
await assert.rejects(db.exec('UPDATE public.orders SET delivery_fee=-1 WHERE id=1'), /non-negative/);
await db.exec("UPDATE public.orders SET payment_status='paid' WHERE id=1; DELETE FROM public.daily_sales");
await assert.rejects(db.exec('UPDATE public.orders SET delivery_fee=6 WHERE id=1'), /summary not found/);
assert.equal(Number((await row()).total_amount),105);
await db.exec("SELECT set_config('test.uid','',false); SELECT set_config('test.role','service_role',false); UPDATE public.orders SET order_status='delivered' WHERE id=1");
assert.equal((await row()).order_status,'delivered');
await db.close();
console.log('Order migration tests passed (isolated PGlite, simulated payment trigger).');
