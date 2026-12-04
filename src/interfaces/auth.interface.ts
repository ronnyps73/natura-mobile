import type { ApiResponse, Identificador } from '../types/api';

export interface UsuarioAutenticado {
  id: number;
  pacienteId?: Identificador | null;
  nombre: string;
  email: string;
  fotoPerfil: string | null;
  proveedor: string;
  rol: string;
  ultimoLogin: string | null;
  aceptoTerminosEn: string | null;
  aceptoDatosSaludEn: string | null;
  versionTerminos: string | null;
}

export interface DatosAutenticacion {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  usuario: UsuarioAutenticado;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SolicitudLoginGoogle {
  googleToken: string;
  email: string;
  nombre: string;
}

export interface RegisterRequest {
    nombre:           string;
    email:            string;
    password:         string;
    confirmPassword:  string;
    aceptoTerminos:   boolean;
    aceptoDatosSalud: boolean;
    versionTerminos:  string;
}

export interface RegisterResponse {
    accessToken: string;
    tokenType:   string;
    expiresIn:   number;
    usuario:     Usuario;
}

export interface Usuario {
    id:                 number;
    nombre:             string;
    email:              string;
    fotoPerfil:         null;
    proveedor:          string;
    rol:                string;
    ultimoLogin:        null;
    aceptoTerminosEn:   Date;
    aceptoDatosSaludEn: Date;
    versionTerminos:    string;
    paciente:           Paciente;
}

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
}

export type AuthValidationField = 'email' | 'password' | 'confirmPassword' | 'general';

export type AuthValidationCode =
    | 'EMAIL_REQUIRED'
    | 'EMAIL_INVALID'
    | 'EMAIL_IN_USE'
    | 'PASSWORD_REQUIRED'
    | 'PASSWORD_MIN_LENGTH'
    | 'PASSWORD_COMPLEXITY'
    | 'PASSWORD_MISMATCH'
    | 'INVALID_CREDENTIALS'
    | 'UNKNOWN';

export interface AuthValidationError {
    field: AuthValidationField;
    code: AuthValidationCode;
    params?: {
      minimum?: number;
    };
}

export type RespuestaAutenticacion = ApiResponse<DatosAutenticacion>;
