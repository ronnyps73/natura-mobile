export default function useHasSymptoms(route: any, navigation: any) {
  const datosPrevios = route.params?.datosPrevios || null;

  const handleYes = () => {
    navigation.navigate('SelectSymptoms', { datosPrevios });
  };

  const handleNo = () => {
    navigation.navigate('HasLabs', { datosPrevios });
  };

  return {
    handleYes,
    handleNo,
    goBack: () => navigation.goBack(),
  };
}
