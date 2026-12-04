export type ArchivoNativo = {
  uri: string;
  type: string;
  name: string;
};

type FormDataConArchivoNativo = FormData & {
  append(nombre: string, archivo: ArchivoNativo): void;
};

export function agregarArchivoNativo(
  formData: FormData,
  nombreCampo: string,
  archivo: ArchivoNativo
): void {
  (formData as FormDataConArchivoNativo).append(nombreCampo, archivo);
}
