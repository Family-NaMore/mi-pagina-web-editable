
const SUPABASE_URL = "https://cvcwmndahafcbfogxpyc.supabase.co";
const SUPABASE_KEY = "sb_publishable_R1FDtV9RfR9NnGGTGph4Sw_50jABV9K";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

async function subirImagen(archivo) {
    if (!archivo) {
        throw new Error("Selecciona una imagen.");
    }

    const extension = archivo.name.split(".").pop();
    const nombreArchivo = `${crypto.randomUUID()}.${extension}`;

    const { data, error } = await supabaseClient
        .storage
        .from("imagenes")
        .upload(nombreArchivo, archivo);

    if (error) {
        throw error;
    }

    const { data: urlPublica } = supabaseClient
        .storage
        .from("imagenes")
        .getPublicUrl(data.path);

    return urlPublica.publicUrl;
}
