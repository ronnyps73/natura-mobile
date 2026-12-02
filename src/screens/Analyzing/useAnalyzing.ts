import { useEffect } from 'react';

const DATOS_PREVIOS_VACIOS = {};

export default function useAnalyzing(route: any, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || DATOS_PREVIOS_VACIOS;

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('RecipeResult', { datosPrevios });
    }, 3500);

    return () => clearTimeout(timer);
  }, [datosPrevios, navigation]);
}
