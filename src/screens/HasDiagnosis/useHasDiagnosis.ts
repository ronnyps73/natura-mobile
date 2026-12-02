export default function useHasDiagnosis(navigation: any) {
  const handleYes = () => {
    navigation.navigate('SelectDiagnosis');
  };

  const handleNo = () => {
    navigation.navigate('HasSymptoms');
  };

  return {
    handleYes,
    handleNo,
    goBack: () => navigation.goBack(),
  };
}
