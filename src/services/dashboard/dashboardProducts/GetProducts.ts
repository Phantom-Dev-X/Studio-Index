import supabase from "../../../lib/supabase";

export async function GetProducts() {
    // 1. Get the current session
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

    // 2. Stop early if there is an error or no logged-in user
    if (sessionError || !sessionData.session) {
        console.log("Failed to get session:", sessionError?.message);
        return [];
    }

    const userId = sessionData.session.user.id;

    // 3. Query products using the local userId variable
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', userId);

    if (error) {
        console.log("Failed in getting products:", error.message);
        return [];
    }
    console.log(data)
    return data;
}
