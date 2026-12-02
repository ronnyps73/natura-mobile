// src/services/carritoService.js
import { API_URL } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const carritoService = {
  /**
   * ✅ Crear una orden en WooCommerce con los suplementos que el paciente eligió
   * POST /api/carrito/orden
   */
  crearOrden: async (productos, paciente) => {
    try {
      const token = await AsyncStorage.getItem('token');


      const response = await fetch(`${API_URL}/carrito/orden`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productos, paciente }),
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('❌ Respuesta no es JSON:', textResponse.substring(0, 200));
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear la orden');
      }

      return data;

    } catch (error) {
      console.error('❌ Error en crearOrden:', error);
      throw error;
    }
  },
};