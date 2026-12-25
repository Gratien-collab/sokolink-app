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

const me = async () => (await supabase.auth.getUser()).data?.user;

// Envoie les photos des documents (bucket privé)
export const sendDocs = async (docType, uris) => {
  try {
    const user = await me();
    if (!user) return false;
    const type = docType.startsWith("Carte") ? "carte" : docType.startsWith("Passe") ? "passeport" : "registre";
    for (let i = 0; i < uris.length; i++) {
      const body = await (await fetch(uris[i])).arrayBuffer();
      const { error } = await supabase.storage.from("seller-docs")
        .upload(`${user.id}/${type}-${Date.now()}-${i}.jpg`, body, { contentType: "image/jpeg" });
      if (error) return false;
    }
    return true;
  } catch (e) {
    return false;
  }
};

// État de la demande du vendeur et rôle administrateur
export const accountStatus = async () => {
  const user = await me();
  if (!user) return {};
  const profile = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const app = await supabase.from("seller_applications").select("status").eq("user_id", user.id)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const docs = await supabase.storage.from("seller-docs").list(user.id);
  return { isAdmin: profile.data?.role === "admin", status: app.data?.status, hasDocs: !!docs.data?.length };
};
