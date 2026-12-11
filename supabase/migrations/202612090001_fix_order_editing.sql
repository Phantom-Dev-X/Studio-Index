-- Seller ownership remains enforced by the existing orders RLS policy.
CREATE OR REPLACE FUNCTION public.protect_order_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.order_status IS DISTINCT FROM NEW.order_status THEN
    IF auth.role() IS DISTINCT FROM 'service_role'
       AND (auth.uid() IS NULL OR OLD.seller_id IS DISTINCT FROM auth.uid()
            OR NEW.seller_id IS DISTINCT FROM auth.uid()) THEN
      RAISE EXCEPTION 'Only the owning seller can change order status'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Run before on_order_paid, so payment transitions see the new amount.
CREATE OR REPLACE FUNCTION public.adjust_order_delivery_fee_total()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  fee_difference numeric;
BEGIN
  IF OLD.delivery_fee IS NOT DISTINCT FROM NEW.delivery_fee THEN
    RETURN NEW;
  END IF;
  IF NEW.delivery_fee < 0 THEN
    RAISE EXCEPTION 'Delivery fee must be non-negative';
  END IF;
  IF OLD.seller_id IS DISTINCT FROM NEW.seller_id THEN
    RAISE EXCEPTION 'Cannot change seller and delivery fee in the same update';
  END IF;
  fee_difference := COALESCE(NEW.delivery_fee, 0) - COALESCE(OLD.delivery_fee, 0);
  NEW.total_amount := OLD.total_amount + fee_difference;
  IF NEW.total_amount < 0 THEN
    RAISE EXCEPTION 'Delivery fee would make the total negative';
  END IF;

  -- on_order_paid handles transitions into/out of paid. Only adjust an
  -- already-counted order here when it remains paid.
  IF OLD.payment_status = 'paid' AND NEW.payment_status = 'paid'
     AND OLD.sales_counted AND fee_difference <> 0 THEN
    UPDATE public.daily_sales
       SET total_sales = total_sales + fee_difference, updated_at = now()
     WHERE seller_id = OLD.seller_id AND sales_date = OLD.sales_counted_date;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Daily sales summary not found for order %', OLD.id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS aa_adjust_order_delivery_fee_total ON public.orders;
CREATE TRIGGER aa_adjust_order_delivery_fee_total
BEFORE UPDATE OF delivery_fee ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.adjust_order_delivery_fee_total();
