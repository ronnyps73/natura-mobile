export interface Paciente {
    id:                     number;
    nombre:                 string;
    genero?:                string;
    telefono?:              string;
    direccion?:             string;
    peso?:                  number;
    altura?:                number;
    alergias?:              string;
    medicamentosActuales?:  string;
    enfermedadesCronicas?:  string;
    historialMedico?:       string;
    fechaNacimiento?:       string;
    usuario:                Usuario;
}

export interface Usuario {
    id:         number;
    nombre:     string;
    email:      string;
    fotoPerfil: null;
    proveedor:  string;
}


export interface PacienteRequest {
    nombre:               string;
    genero:               string;
    telefono:             string;
    direccion:            string;
    peso:                 number;
    altura:               number;
    alergias?:             string;
    medicamentosActuales?: string;
    enfermedadesCronicas?: string;
    historialMedico?:      string;
    fechaNacimiento:      string;
}
