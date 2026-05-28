import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getSuggestedProductImage } from '../utils/productImages';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorMessage } from '../components/ErrorMessage';
import { createProduct, updateProduct } from '../services/productService';
import {
  borderRadius,
  colors,
  fontSize,
  shadow,
  spacing,
} from '../styles/theme';
import { RootStackParamList } from '../types/navigation';
import { ProductFormData } from '../types/product';

type ProductFormScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ProductForm'
>;

type FieldErrors = {
  title?: string;
  description?: string;
  price?: string;
  stock?: string;
  category?: string;
};

function hasLetter(value: string) {
  return /[a-zA-ZÀ-ÿ]/.test(value);
}

function formatPriceFromNumber(value?: number) {
  if (!value) {
    return '';
  }

  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPriceInput(value: string) {
  const onlyDigits = value.replace(/\D/g, '').slice(0, 6);

  if (!onlyDigits) {
    return '';
  }

  const numericValue = Number(onlyDigits) / 100;

  return numericValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parsePriceInput(value: string) {
  return Number(value.replace(/\./g, '').replace(',', '.'));
}

function formatStockFromNumber(value?: number) {
  if (value === undefined || value === null) {
    return '';
  }

  return value.toLocaleString('pt-BR', {
    maximumFractionDigits: 0,
  });
}

function formatStockInput(value: string) {
  const onlyDigits = value.replace(/\D/g, '').slice(0, 5);

  if (!onlyDigits) {
    return '';
  }

  return Number(onlyDigits).toLocaleString('pt-BR', {
    maximumFractionDigits: 0,
  });
}

function parseStockInput(value: string) {
  return Number(value.replace(/\./g, ''));
}

export function ProductFormScreen({
  route,
  navigation,
}: ProductFormScreenProps) {
  const product = route.params?.product;
  const isEditing = Boolean(product);

  const [title, setTitle] = useState(product?.title ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(formatPriceFromNumber(product?.price));
  const [stock, setStock] = useState(formatStockFromNumber(product?.stock));
  const [category, setCategory] = useState(product?.category ?? '');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleGoBack() {
    navigation.goBack();
  }

  function validateTitle(value: string) {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return 'Informe o título do produto.';
    }

    if (trimmedValue.length < 3) {
      return 'O título deve ter pelo menos 3 caracteres.';
    }

    if (!hasLetter(trimmedValue)) {
      return 'O título precisa conter pelo menos uma letra.';
    }

    return '';
  }

  function validateDescription(value: string) {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return 'Informe a descrição do produto.';
    }

    if (trimmedValue.length < 10) {
      return 'A descrição deve ter pelo menos 10 caracteres.';
    }

    if (!hasLetter(trimmedValue)) {
      return 'A descrição precisa conter pelo menos uma letra.';
    }

    return '';
  }

  function validatePrice(value: string) {
    const numericValue = parsePriceInput(value);

    if (!value.trim()) {
      return 'Informe o preço do produto.';
    }

    if (Number.isNaN(numericValue) || numericValue <= 0) {
      return 'Informe um preço válido maior que zero.';
    }

    if (numericValue > 9999.99) {
      return 'O preço deve ser menor ou igual a R$ 9.999,99.';
    }

    return '';
  }

  function validateStock(value: string) {
    const numericValue = parseStockInput(value);

    if (!value.trim()) {
      return 'Informe a quantidade em estoque.';
    }

    if (
      Number.isNaN(numericValue) ||
      numericValue < 0 ||
      !Number.isInteger(numericValue)
    ) {
      return 'Informe um estoque válido em número inteiro.';
    }

    if (numericValue > 99999) {
      return 'O estoque deve ser menor ou igual a 99.999 unidades.';
    }

    return '';
  }

  function validateCategory(value: string) {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return 'Informe a categoria do produto.';
    }

    if (trimmedValue.length < 3) {
      return 'A categoria deve ter pelo menos 3 caracteres.';
    }

    if (!hasLetter(trimmedValue)) {
      return 'A categoria precisa conter pelo menos uma letra.';
    }

    return '';
  }

  function updateFieldError(field: keyof FieldErrors, message: string) {
    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [field]: message || undefined,
    }));
  }

  function handleTitleChange(value: string) {
    const limitedValue = value.slice(0, 60);
    setTitle(limitedValue);
    updateFieldError('title', validateTitle(limitedValue));
  }

  function handleDescriptionChange(value: string) {
    const limitedValue = value.slice(0, 180);
    setDescription(limitedValue);
    updateFieldError('description', validateDescription(limitedValue));
  }

  function handleCategoryChange(value: string) {
    const sanitizedValue = value
      .replace(/[^a-zA-Z0-9À-ÿ\s-]/g, '')
      .slice(0, 40);

    setCategory(sanitizedValue);
    updateFieldError('category', validateCategory(sanitizedValue));
  }

  function handlePriceChange(value: string) {
    const formattedValue = formatPriceInput(value);

    setPrice(formattedValue);
    updateFieldError('price', validatePrice(formattedValue));
  }

  function handleStockChange(value: string) {
    const formattedValue = formatStockInput(value);

    setStock(formattedValue);
    updateFieldError('stock', validateStock(formattedValue));
  }

  function validateForm(): ProductFormData | null {
    const errors: FieldErrors = {
      title: validateTitle(title),
      description: validateDescription(description),
      price: validatePrice(price),
      stock: validateStock(stock),
      category: validateCategory(category),
    };

    setFieldErrors({
      title: errors.title || undefined,
      description: errors.description || undefined,
      price: errors.price || undefined,
      stock: errors.stock || undefined,
      category: errors.category || undefined,
    });

    const hasErrors = Object.values(errors).some(Boolean);

    if (hasErrors) {
      setErrorMessage('Corrija os campos destacados antes de continuar.');
      return null;
    }

    setErrorMessage('');

    return {
      title: title.trim(),
      description: description.trim(),
      price: parsePriceInput(price),
      stock: parseStockInput(stock),
      category: category.trim().toLowerCase(),
    };
  }

  async function handleSubmit() {
    const formData = validateForm();

    if (!formData) {
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage('');

      if (isEditing && product) {
        if (product.isLocal) {
          navigation.navigate({
            name: 'Products',
            params: {
              updatedProduct: {
                ...product,
                ...formData,
                id: product.id,
                thumbnail: product.thumbnail,
                localImage: product.localImage,
                isLocal: true,
                images: product.images,
              },
            },
            merge: true,
          });

          return;
        }

        const updatedProduct = await updateProduct(product.id, formData);

        navigation.navigate({
          name: 'Products',
          params: {
            updatedProduct: {
              ...product,
              ...updatedProduct,
              ...formData,
              id: product.id,
              thumbnail: product.thumbnail,
              localImage: product.localImage,
              isLocal: product.isLocal,
              images: product.images,
            },
          },
          merge: true,
        });

        return;
      }

      const createdProduct = await createProduct(formData);
      const suggestedImage = getSuggestedProductImage(formData.title);
      const localCreatedProductId = Date.now();

      navigation.navigate({
        name: 'Products',
        params: {
          createdProduct: {
            ...createdProduct,
            ...formData,
            id: localCreatedProductId,
            thumbnail: createdProduct.thumbnail,
            localImage: suggestedImage,
            isLocal: true,
            images: createdProduct.images,
          },
        },
        merge: true,
      });
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível salvar o produto.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroSection}>
            <View style={styles.heroContent}>
              <View style={styles.topBar}>
                <View style={styles.headerTextBlock}>
                  <Text style={styles.appName}>MiniStock</Text>
                  <Text style={styles.pageTitle}>
                    {isEditing ? 'Editar produto' : 'Novo produto'}
                  </Text>
                  <Text style={styles.pageSubtitle}>
                    {isEditing
                      ? 'Atualize as informações do item selecionado.'
                      : 'Cadastre um novo item no catálogo de estoque.'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.backHeaderButton}
                  onPress={handleGoBack}
                  disabled={isSubmitting}
                  activeOpacity={0.85}
                >
                  <Text style={styles.backHeaderButtonText}>Voltar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <Text style={styles.formTitle}>
                  {isEditing ? 'Dados para edição' : 'Dados do produto'}
                </Text>
                <Text style={styles.formSubtitle}>
                  Preencha os campos abaixo para salvar o produto.
                </Text>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Título</Text>
                  <Text style={styles.helperText}>{title.length}/60</Text>
                </View>

                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.title && styles.inputError,
                  ]}
                  placeholder="Ex: Máscara de cílios"
                  placeholderTextColor={colors.textSecondary}
                  value={title}
                  onChangeText={handleTitleChange}
                  editable={!isSubmitting}
                />
                {fieldErrors.title ? (
                  <Text style={styles.fieldErrorText}>{fieldErrors.title}</Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Descrição</Text>
                  <Text style={styles.helperText}>
                    {description.length}/180
                  </Text>
                </View>

                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    fieldErrors.description && styles.inputError,
                  ]}
                  placeholder="Informe uma descrição com pelo menos 10 caracteres"
                  placeholderTextColor={colors.textSecondary}
                  value={description}
                  onChangeText={handleDescriptionChange}
                  editable={!isSubmitting}
                  multiline
                  textAlignVertical="top"
                />
                {fieldErrors.description ? (
                  <Text style={styles.fieldErrorText}>
                    {fieldErrors.description}
                  </Text>
                ) : null}
              </View>

              <View style={styles.row}>
                <View style={[styles.fieldGroup, styles.rowField]}>
                  <Text style={styles.label}>Preço</Text>
                  <TextInput
                    style={[
                      styles.input,
                      fieldErrors.price && styles.inputError,
                    ]}
                    placeholder="Ex: 99,90"
                    placeholderTextColor={colors.textSecondary}
                    value={price}
                    onChangeText={handlePriceChange}
                    editable={!isSubmitting}
                    keyboardType="number-pad"
                  />
                  {fieldErrors.price ? (
                    <Text style={styles.fieldErrorText}>
                      {fieldErrors.price}
                    </Text>
                  ) : (
                    <Text style={styles.inputHint}>Máximo: R$ 9.999,99</Text>
                  )}
                </View>

                <View style={[styles.fieldGroup, styles.rowField]}>
                  <Text style={styles.label}>Estoque</Text>
                  <TextInput
                    style={[
                      styles.input,
                      fieldErrors.stock && styles.inputError,
                    ]}
                    placeholder="Ex: 10"
                    placeholderTextColor={colors.textSecondary}
                    value={stock}
                    onChangeText={handleStockChange}
                    editable={!isSubmitting}
                    keyboardType="number-pad"
                  />
                  {fieldErrors.stock ? (
                    <Text style={styles.fieldErrorText}>
                      {fieldErrors.stock}
                    </Text>
                  ) : (
                    <Text style={styles.inputHint}>
                      Número inteiro até 99.999
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Categoria</Text>
                  <Text style={styles.helperText}>{category.length}/40</Text>
                </View>

                <TextInput
                  style={[
                    styles.input,
                    fieldErrors.category && styles.inputError,
                  ]}
                  placeholder="Ex: beauty"
                  placeholderTextColor={colors.textSecondary}
                  value={category}
                  onChangeText={handleCategoryChange}
                  editable={!isSubmitting}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {fieldErrors.category ? (
                  <Text style={styles.fieldErrorText}>
                    {fieldErrors.category}
                  </Text>
                ) : null}
              </View>

              <ErrorMessage message={errorMessage} />

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  isSubmitting && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.textLight} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {isEditing ? 'Salvar alterações' : 'Cadastrar produto'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: colors.background,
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
  formCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadow,
  },
  formHeader: {
    marginBottom: spacing.xs,
  },
  formTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '900',
  },
  formSubtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: fontSize.md,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  fieldErrorText: {
    color: colors.danger,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  inputHint: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 110,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowField: {
    flex: 1,
  },
  submitButton: {
    height: 54,
    marginTop: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: colors.textLight,
    fontSize: fontSize.md,
    fontWeight: '900',
  },
});