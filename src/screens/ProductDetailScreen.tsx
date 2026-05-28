import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { deleteProduct, getProductById } from '../services/productService';
import {
  borderRadius,
  colors,
  fontSize,
  shadow,
  spacing,
} from '../styles/theme';
import { RootStackParamList } from '../types/navigation';
import { Product } from '../types/product';

type ProductDetailScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ProductDetail'
>;

export function ProductDetailScreen({
  route,
  navigation,
}: ProductDetailScreenProps) {
  const { productId, product: productFromParams } = route.params;

  const [product, setProduct] = useState<Product | null>(
    productFromParams ?? null
  );
  const [isLoading, setIsLoading] = useState(!productFromParams);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadProductDetail() {
      if (productFromParams) {
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage('');

        const response = await getProductById(productId);
        setProduct(response);
      } catch (error) {
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Não foi possível carregar os detalhes do produto.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadProductDetail();
  }, [productId, productFromParams]);

  function handleGoBack() {
    navigation.goBack();
  }

  function handleEdit() {
    if (!product) {
      return;
    }

    navigation.navigate('ProductForm', {
      product,
    });
  }

  function handleDelete() {
    if (!product) {
      return;
    }

    const message = `Deseja realmente excluir "${product.title}"? Esta ação não pode ser desfeita.`;

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(message);

      if (confirmed) {
        confirmDelete();
      }

      return;
    }

    Alert.alert('Excluir produto', message, [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: confirmDelete,
      },
    ]);
  }

  async function confirmDelete() {
    if (!product) {
      return;
    }

    try {
      setIsDeleting(true);
      setErrorMessage('');

      if (!product.isLocal) {
        await deleteProduct(product.id);
      }

      navigation.navigate({
        name: 'Products',
        params: {
          deletedProductId: product.id,
        },
        merge: true,
      });
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível excluir o produto.');
      }
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <Loading message="Carregando detalhes..." />;
  }

  if (!product) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Produto não encontrado</Text>
        <Text style={styles.emptyMessage}>
          Não foi possível localizar as informações deste produto.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={handleGoBack}
          activeOpacity={0.85}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }


  const imageUri = product.thumbnail || product.images?.[0];

  const imageSource = product.localImage
    ? product.localImage
    : imageUri
      ? { uri: imageUri }
      : undefined;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <View style={styles.topBar}>
              <View style={styles.headerTextBlock}>
                <Text style={styles.appName}>MiniStock</Text>
                <Text style={styles.pageTitle}>Detalhes do produto</Text>
                <Text style={styles.pageSubtitle}>
                  Visualize as informações completas do item selecionado.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.backHeaderButton}
                onPress={handleGoBack}
                activeOpacity={0.85}
              >
                <Text style={styles.backHeaderButtonText}>Voltar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.imageCard}>
            {imageSource ? (
              <Image
                source={imageSource}
                style={styles.image}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imagePlaceholderText}>Sem imagem</Text>
              </View>
            )}
          </View>

          <View style={styles.infoCard}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{product.category}</Text>
            </View>

            <Text style={styles.title}>{product.title}</Text>

            <Text style={styles.description}>{product.description}</Text>

            <View style={styles.metricsRow}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Preço</Text>
                <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>
              </View>

              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Estoque</Text>
                <Text style={styles.stock}>{product.stock} un.</Text>
              </View>
            </View>

            <ErrorMessage message={errorMessage} />

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={handleEdit}
                disabled={isDeleting}
                activeOpacity={0.85}
              >
                <Text style={styles.editButtonText}>Editar produto</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={handleDelete}
                disabled={isDeleting}
                activeOpacity={0.85}
              >
                {isDeleting ? (
                  <ActivityIndicator color={colors.danger} />
                ) : (
                  <Text style={styles.deleteButtonText}>Excluir produto</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  heroSection: {
    width: '100%',
    backgroundColor: colors.primary,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  heroContent: {
    width: '100%',
    maxWidth: 980,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerTextBlock: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  appName: {
    color: '#BFDBFE',
    fontSize: fontSize.sm,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  pageTitle: {
    marginTop: spacing.xs,
    color: colors.textLight,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
  },
  pageSubtitle: {
    marginTop: spacing.xs,
    color: '#DBEAFE',
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  backHeaderButton: {
    minHeight: 42,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexShrink: 0,
  },
  backHeaderButtonText: {
    color: colors.textLight,
    fontSize: fontSize.sm,
    fontWeight: '900',
  },
  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  imageCard: {
    width: '100%',
    height: 300,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  imagePlaceholderText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  infoCard: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadow,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: '#DBEAFE',
  },
  categoryText: {
    color: colors.primaryDark,
    fontSize: fontSize.xs,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    lineHeight: 24,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metricBox: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  price: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontSize: fontSize.lg,
    fontWeight: '900',
  },
  stock: {
    marginTop: spacing.xs,
    color: colors.success,
    fontSize: fontSize.lg,
    fontWeight: '900',
  },
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    height: 52,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: colors.primary,
  },
  editButtonText: {
    color: colors.textLight,
    fontSize: fontSize.md,
    fontWeight: '900',
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  deleteButtonText: {
    color: colors.danger,
    fontSize: fontSize.md,
    fontWeight: '900',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '900',
    textAlign: 'center',
  },
  emptyMessage: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: fontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  backButton: {
    marginTop: spacing.lg,
    height: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  backButtonText: {
    color: colors.textLight,
    fontSize: fontSize.md,
    fontWeight: '900',
  },
});