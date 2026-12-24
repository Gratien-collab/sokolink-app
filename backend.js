import { supabase } from "./supabase";

// Crée ou met à jour la boutique de l'utilisateur connecté dans Supabase.
// Renvoie null si tout va bien, sinon un message.
export const syncShop = async (shop, phone) => {
  const fail = "Boutique non enregistrée en ligne. Vérifiez votre connexion puis enregistrez-la de nouveau.";
  try {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return fail;
    const found = await supabase.from("shops").select("id").eq("owner_id", auth.user.id).maybeSingle();
    if (found.error) return fail;
    let id = found.data?.id;
    if (!id) {
      const country = await supabase.from("countries").select("code").eq("name", shop.country).maybeSingle();
      if (!country.data) return fail;
      const created = await supabase.rpc("create_shop", {
        p_name: shop.name, p_province: shop.province,
        p_phone: phone || "", p_country: country.data.code
      });
      if (created.error) return fail;
      id = created.data;
    }
    const { error } = await supabase.from("shops")
      .update({ name: shop.name, province: shop.province, description: shop.description || "" })
      .eq("id", id);
    return error ? fail : null;
  } catch (e) {
    return fail;
  }
};
