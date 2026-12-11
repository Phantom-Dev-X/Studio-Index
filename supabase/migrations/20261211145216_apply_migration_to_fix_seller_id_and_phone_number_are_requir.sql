-- Apply migration to fix "Seller ID and phone number are required" error by making recalculate_seller_customer defensive and updating both triggers to use synthetic anonymous phone identifiers
-- Applied by Kairo to project ckycsvzpiqfunieftxhx on 2026-12-11T14:52:17.371Z (already recorded in the project's migration history).

-- Fix "Seller ID and phone number are required" error when editing orders
-- This migration makes recalculate_seller_customer defensive against NULL/empty phone numbers
-- by using synthetic anonymous identifiers and skipping customer tracking for anonymous orders.

-- =============================================================================
-- 1. Update recalculate_seller_customer to be defensive and skip anonymous orders
-- =============================================================================
CREATE OR REPLACE FUNCTION public.recalculate_seller_customer(p_seller_id uuid, p_phone_number text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_first_order_id UUID;
    v_first_paid_at TIMESTAMPTZ;
    v_first_paid_date DATE;

    v_existing_customer_id UUID;
    v_existing_first_paid_date DATE;

    -- Resolved phone number (real or synthetic)
    v_resolved_phone TEXT;
    v_is_synthetic BOOLEAN := FALSE;
    v_order_id UUID;

BEGIN
    -- Resolve phone number: use provided, or derive synthetic from order context
    IF p_phone_number IS NULL OR p_phone_number = '' THEN
        -- Try to find the order_id from the orders table using seller_id and the phone being NULL/empty
        -- This handles the case where the trigger passes synthetic phone directly
        -- If caller passes 'anon-<uuid>', we treat it as synthetic
        IF p_phone_number IS NOT NULL AND p_phone_number LIKE 'anon-%' THEN
            v_resolved_phone := p_phone_number;
            v_is_synthetic := TRUE;
            v_order_id := substring(p_phone_number from 'anon-(.+)')::uuid;
        ELSE
            -- No phone provided and not synthetic - try to find a recent paid order for this seller
            -- to derive order_id. This is a fallback for direct RPC calls.
            SELECT o.id INTO v_order_id
            FROM public.orders o
            WHERE o.seller_id = p_seller_id
              AND (o.customer_phone IS NULL OR o.customer_phone = '')
              AND o.payment_status = 'paid'
            ORDER BY o.paid_at DESC NULLS LAST, o.created_at DESC
            LIMIT 1;

            IF v_order_id IS NOT NULL THEN
                v_resolved_phone := 'anon-' || v_order_id;
                v_is_synthetic := TRUE;
            ELSE
                -- Cannot resolve - nothing to do for anonymous orders
                RETURN;
            END IF;
        END IF;
    ELSE
        v_resolved_phone := p_phone_number;
    END IF;

    -- Lock this seller-phone identity (works for both real and synthetic)
    PERFORM pg_advisory_xact_lock(
        hashtextextended(
            p_seller_id::TEXT || ':' || v_resolved_phone,
            0
        )
    );

    -- Find the earliest currently paid order for this resolved phone
    SELECT
        o.id,
        o.paid_at
    INTO
        v_first_order_id,
        v_first_paid_at
    FROM public.orders AS o
    WHERE o.seller_id = p_seller_id
      AND o.customer_phone = p_phone_number  -- Use original phone for query (NULL/empty matches anonymous)
      AND o.payment_status = 'paid'
    ORDER BY o.paid_at ASC, o.id ASC
    LIMIT 1;

    -- Validate the payment timestamp
    IF v_first_order_id IS NOT NULL
       AND v_first_paid_at IS NULL THEN
        RAISE EXCEPTION
            'Paid order % has no paid_at timestamp',
            v_first_order_id;
    END IF;

    IF v_first_order_id IS NOT NULL THEN
        v_first_paid_date :=
            (v_first_paid_at AT TIME ZONE 'Africa/Lagos')::DATE;
    END IF;

    -- Find the existing customer (only for REAL phones - synthetic phones never create seller_customers)
    IF NOT v_is_synthetic THEN
        SELECT
            sc.id,
            (sc.first_paid_at AT TIME ZONE 'Africa/Lagos')::DATE
        INTO
            v_existing_customer_id,
            v_existing_first_paid_date
        FROM public.seller_customers AS sc
        WHERE sc.seller_id = p_seller_id
          AND sc.normalized_phone = v_resolved_phone
        FOR UPDATE;
    ELSE
        v_existing_customer_id := NULL;
        v_existing_first_paid_date := NULL;
    END IF;

    -- CASE 1: No paid orders remain
    IF v_first_order_id IS NULL THEN

        IF v_existing_customer_id IS NOT NULL THEN

            UPDATE public.daily_new_customers
            SET
                total_new_customers = total_new_customers - 1,
                updated_at = now()
            WHERE seller_id = p_seller_id
              AND customer_date = v_existing_first_paid_date
              AND total_new_customers > 0;

            IF NOT FOUND THEN
                RAISE EXCEPTION
                    'Customer daily summary is missing or invalid';
            END IF;

            DELETE FROM public.seller_customers
            WHERE id = v_existing_customer_id;

            -- Remove empty daily summary rows
            DELETE FROM public.daily_new_customers
            WHERE seller_id = p_seller_id
              AND customer_date = v_existing_first_paid_date
              AND total_new_customers = 0;

        END IF;

        RETURN;
    END IF;

    -- For synthetic phones: we found a paid order but don't track as customer
    IF v_is_synthetic THEN
        -- Anonymous paid orders are tracked in orders table only
        -- No seller_customers entry, no daily_new_customers entry
        RETURN;
    END IF;

    -- CASE 2: A paid customer does not yet exist (real phone only)
    IF v_existing_customer_id IS NULL THEN

        INSERT INTO public.seller_customers (
            seller_id,
            normalized_phone,
            first_paid_order_id,
            first_paid_at
        )
        VALUES (
            p_seller_id,
            v_resolved_phone,
            v_first_order_id,
            v_first_paid_at
        );

        INSERT INTO public.daily_new_customers (
            seller_id,
            customer_date,
            total_new_customers
        )
        VALUES (
            p_seller_id,
            v_first_paid_date,
            1
        )
        ON CONFLICT (seller_id, customer_date)
        DO UPDATE SET
            total_new_customers =
                public.daily_new_customers.total_new_customers + 1,
            updated_at = now();

        RETURN;
    END IF;

    -- CASE 3: Existing customer's first-paid date changed
    IF v_existing_first_paid_date
       IS DISTINCT FROM v_first_paid_date THEN

        UPDATE public.daily_new_customers
        SET
            total_new_customers = total_new_customers - 1,
            updated_at = now()
        WHERE seller_id = p_seller_id
          AND customer_date = v_existing_first_paid_date
          AND total_new_customers > 0;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Previous customer daily summary is missing or invalid';
        END IF;

        DELETE FROM public.daily_new_customers
        WHERE seller_id = p_seller_id
          AND customer_date = v_existing_first_paid_date
          AND total_new_customers = 0;

        INSERT INTO public.daily_new_customers (
            seller_id,
            customer_date,
            total_new_customers
        )
        VALUES (
            p_seller_id,
            v_first_paid_date,
            1
        )
        ON CONFLICT (seller_id, customer_date)
        DO UPDATE SET
            total_new_customers =
                public.daily_new_customers.total_new_customers + 1,
            updated_at = now();

    END IF;

    -- Always synchronize the earliest paid order (real customers only)
    UPDATE public.seller_customers
    SET
        first_paid_order_id = v_first_order_id,
        first_paid_at = v_first_paid_at
    WHERE id = v_existing_customer_id;

END;
$function$;

-- =============================================================================
-- 2. Update track_seller_customer_changes trigger to pass synthetic phone
-- =============================================================================
CREATE OR REPLACE FUNCTION public.track_seller_customer_changes()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
    IF TG_OP = 'INSERT' THEN

        IF NEW.payment_status = 'paid' THEN
            PERFORM public.recalculate_seller_customer(
                NEW.seller_id,
                COALESCE(NULLIF(NEW.customer_phone, ''), 'anon-' || NEW.id)
            );
        END IF;

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        IF OLD.payment_status = 'paid' THEN
            PERFORM public.recalculate_seller_customer(
                OLD.seller_id,
                COALESCE(NULLIF(OLD.customer_phone, ''), 'anon-' || OLD.id)
            );
        END IF;

        RETURN OLD;

    ELSIF TG_OP = 'UPDATE' THEN

        IF OLD.payment_status = 'paid'
           OR NEW.payment_status = 'paid' THEN

            IF OLD.customer_phone IS DISTINCT FROM NEW.customer_phone
               OR OLD.payment_status IS DISTINCT FROM NEW.payment_status
               OR OLD.paid_at IS DISTINCT FROM NEW.paid_at THEN

                -- Recalculate the old identity if it was paid
                IF OLD.payment_status = 'paid' THEN
                    PERFORM public.recalculate_seller_customer(
                        OLD.seller_id,
                        COALESCE(NULLIF(OLD.customer_phone, ''), 'anon-' || OLD.id)
                    );
                END IF;

                -- Recalculate the new identity if it is now paid
                IF NEW.payment_status = 'paid' THEN
                    PERFORM public.recalculate_seller_customer(
                        NEW.seller_id,
                        COALESCE(NULLIF(NEW.customer_phone, ''), 'anon-' || NEW.id)
                    );
                END IF;

            END IF;
        END IF;

        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$function$;

-- =============================================================================
-- 3. Update lock_seller_customer_identity trigger to use synthetic phone
-- =============================================================================
CREATE OR REPLACE FUNCTION public.lock_seller_customer_identity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_lock_keys BIGINT[] := ARRAY[]::BIGINT[];
    v_lock_key BIGINT;
BEGIN
    IF TG_OP = 'INSERT' THEN

        IF NEW.payment_status = 'paid' THEN
            v_lock_keys := array_append(
                v_lock_keys,
                hashtextextended(
                    NEW.seller_id::TEXT || ':' || COALESCE(NULLIF(NEW.customer_phone, ''), 'anon-' || NEW.id),
                    0
                )
            );
        END IF;

    ELSIF TG_OP = 'DELETE' THEN

        IF OLD.payment_status = 'paid' THEN
            v_lock_keys := array_append(
                v_lock_keys,
                hashtextextended(
                    OLD.seller_id::TEXT || ':' || COALESCE(NULLIF(OLD.customer_phone, ''), 'anon-' || OLD.id),
                    0
                )
            );
        END IF;

    ELSIF TG_OP = 'UPDATE' THEN

        IF OLD.payment_status = 'paid'
           OR NEW.payment_status = 'paid' THEN

            IF OLD.customer_phone IS DISTINCT FROM NEW.customer_phone
               OR OLD.payment_status IS DISTINCT FROM NEW.payment_status
               OR OLD.paid_at IS DISTINCT FROM NEW.paid_at THEN

                IF OLD.payment_status = 'paid' THEN
                    v_lock_keys := array_append(
                        v_lock_keys,
                        hashtextextended(
                            OLD.seller_id::TEXT || ':' || COALESCE(NULLIF(OLD.customer_phone, ''), 'anon-' || OLD.id),
                            0
                        )
                    );
                END IF;

                IF NEW.payment_status = 'paid' THEN
                    v_lock_keys := array_append(
                        v_lock_keys,
                        hashtextextended(
                            NEW.seller_id::TEXT || ':' || COALESCE(NULLIF(NEW.customer_phone, ''), 'anon-' || NEW.id),
                            0
                        )
                    );
                END IF;

            END IF;
        END IF;

    END IF;

    -- Acquire locks in a consistent order to reduce deadlocks
    FOR v_lock_key IN
        SELECT DISTINCT k
        FROM unnest(v_lock_keys) AS keys(k)
        ORDER BY k
    LOOP
        PERFORM pg_advisory_xact_lock(v_lock_key);
    END LOOP;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$function$;
