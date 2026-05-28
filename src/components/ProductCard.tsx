import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { borderRadius, colors, fontSize, shadow, spacing } from '../styles/theme';
import { Product } from '../types/product';

type ProductCardProps = {
  product: Product;
  onPress: (product: Product) => void;
};

export function ProductCard({ product, onPress }: ProductCardProps) {
  const imageSource = product.localImage
  ? product.localImage
  : product.thumbnail
    ? { uri: product.thumbnail }
    : undefined;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(product)}
      activeOpacity={0.85}
    >
      {imageSource ? (
        <Image source={imageSource} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderText}>Sem imagem</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>

        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>

          <View style={styles.stockBadge}>
            <Text style={styles.stockText}>Estoque: {product.stock}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadow,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
  },
  imagePlaceholder: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 22,
  },
  category: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  price: {
    fontSize: fontSize.md,
    fontWeight: '900',
    color: colors.primary,
  },
  stockBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: '#E0F2FE',
  },
  stockText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: '#0369A1',
  },
});