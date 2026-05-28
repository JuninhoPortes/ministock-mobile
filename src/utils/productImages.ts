import { ImageSourcePropType } from 'react-native';

const suggestedImages = {
  mascaraCilios: require('../assets/products/Mascara_Cilios.png'),
  notebook: require('../assets/products/Notebook.png'),
  smartphonePro: require('../assets/products/SmartphonePro.png'),
  perfumeLux: require('../assets/products/PerfumeLux.png'),
  phoneBluetooth: require('../assets/products/PhoneBluetooth.png'),
};

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getSuggestedProductImage(
  title: string
): ImageSourcePropType | undefined {
  const normalizedTitle = normalizeText(title);

  if (
    normalizedTitle.includes('mascara') ||
    normalizedTitle.includes('cilios')
  ) {
    return suggestedImages.mascaraCilios;
  }

  if (normalizedTitle.includes('notebook')) {
    return suggestedImages.notebook;
  }

  if (
    normalizedTitle.includes('smartphone') ||
    normalizedTitle.includes('celular')
  ) {
    return suggestedImages.smartphonePro;
  }

  if (normalizedTitle.includes('perfume')) {
    return suggestedImages.perfumeLux;
  }

  if (
    normalizedTitle.includes('fone') ||
    normalizedTitle.includes('phone') ||
    normalizedTitle.includes('bluetooth')
  ) {
    return suggestedImages.phoneBluetooth;
  }

  return undefined;
}