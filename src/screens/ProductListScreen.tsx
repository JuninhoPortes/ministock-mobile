import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { Loading } from '../components/Loading';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../contexts/AuthContext';
import {
    listCategories,
    listProducts,
    listProductsByCategory,
    searchProducts,
} from '../services/productService';
import {
    borderRadius,
    colors,
    fontSize,
    shadow,
    spacing,
} from '../styles/theme';
import { RootStackParamList } from '../types/navigation';
import { Product } from '../types/product';

type ProductListScreenProps = NativeStackScreenProps<
    RootStackParamList,
    'Products'
>;

const PAGE_LIMIT = 10;

let localCreatedProducts: Product[] = [];
let localUpdatedProducts: Record<number, Product> = {};
let localDeletedProductIds = new Set<number>();

export function ProductListScreen({ route, navigation, }: ProductListScreenProps) {
    const { signOut } = useAuth();

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const [skip, setSkip] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');


    const hasMoreProducts = products.length < totalProducts;

    function productMatchesCurrentFilters(product: Product) {
        const trimmedSearch = searchTerm.trim().toLowerCase();

        if (
            selectedCategory !== 'all' &&
            product.category.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
            return false;
        }

        if (!trimmedSearch) {
            return true;
        }

        return (
            product.title.toLowerCase().includes(trimmedSearch) ||
            product.description.toLowerCase().includes(trimmedSearch) ||
            product.category.toLowerCase().includes(trimmedSearch)
        );
    }

    const applyLocalProductChanges = useCallback(
        (apiProducts: Product[]) => {
            const productsWithoutDeleted = apiProducts.filter(
                (product) => !localDeletedProductIds.has(product.id)
            );

            const productsWithUpdates = productsWithoutDeleted.map((product) =>
                localUpdatedProducts[product.id]
                    ? localUpdatedProducts[product.id]
                    : product
            );

            const visibleCreatedProducts = localCreatedProducts.filter(
                (product) =>
                    !localDeletedProductIds.has(product.id) &&
                    productMatchesCurrentFilters(product)
            );

            const productsWithoutDuplicatedCreated = productsWithUpdates.filter(
                (product) =>
                    !visibleCreatedProducts.some(
                        (createdProduct) => createdProduct.id === product.id
                    )
            );

            return [...visibleCreatedProducts, ...productsWithoutDuplicatedCreated];
        },
        [searchTerm, selectedCategory]
    );

    const loadCategories = useCallback(async () => {
        try {
            const response = await listCategories();
            setCategories(response);
        } catch {
            setCategories([]);
        }
    }, []);

    const loadProducts = useCallback(
        async ({
            nextSkip = 0,
            shouldRefresh = false,
            shouldAppend = false,
        }: {
            nextSkip?: number;
            shouldRefresh?: boolean;
            shouldAppend?: boolean;
        } = {}) => {
            try {
                if (shouldRefresh) {
                    setIsRefreshing(true);
                } else if (shouldAppend) {
                    setIsLoadingMore(true);
                } else {
                    setIsLoading(true);
                }

                setErrorMessage('');

                const trimmedSearch = searchTerm.trim();

                const response =
                    selectedCategory !== 'all'
                        ? await listProductsByCategory({
                            category: selectedCategory,
                            limit: PAGE_LIMIT,
                            skip: nextSkip,
                        })
                        : trimmedSearch
                            ? await searchProducts({ query: trimmedSearch })
                            : await listProducts({
                                limit: PAGE_LIMIT,
                                skip: nextSkip,
                            });

                const responseProducts = applyLocalProductChanges(response.products);

                setProducts((currentProducts) =>
                    shouldAppend
                        ? applyLocalProductChanges([...currentProducts, ...response.products])
                        : responseProducts
                );

                const localCreatedCount = localCreatedProducts.length;
                const localDeletedCount = localDeletedProductIds.size;

                setTotalProducts(
                    Math.max(response.total + localCreatedCount - localDeletedCount, 0)
                );
                setSkip(nextSkip + PAGE_LIMIT);
            } catch (error) {
                if (error instanceof Error) {
                    setErrorMessage(error.message);
                } else {
                    setErrorMessage('Não foi possível carregar os produtos.');
                }
            } finally {
                setIsLoading(false);
                setIsLoadingMore(false);
                setIsRefreshing(false);
            }
        },
        [searchTerm, selectedCategory, applyLocalProductChanges]
    );

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setSkip(0);
            loadProducts({ nextSkip: 0 });
        }, 400);

        return () => clearTimeout(timeoutId);
    }, [loadProducts]);

    useFocusEffect(
        useCallback(() => {
            const createdProduct = route.params?.createdProduct;
            const updatedProduct = route.params?.updatedProduct;
            const deletedProductId = route.params?.deletedProductId;

            if (!createdProduct && !updatedProduct && !deletedProductId) {
                return;
            }

            if (createdProduct) {
                localCreatedProducts = [
                    createdProduct,
                    ...localCreatedProducts.filter(
                        (product) => product.id !== createdProduct.id
                    ),
                ];

                localDeletedProductIds.delete(createdProduct.id);
            }

            if (updatedProduct) {
                const isCreatedLocalProduct = localCreatedProducts.some(
                    (product) => product.id === updatedProduct.id
                );

                if (isCreatedLocalProduct) {
                    localCreatedProducts = localCreatedProducts.map((product) =>
                        product.id === updatedProduct.id ? updatedProduct : product
                    );
                } else {
                    localUpdatedProducts = {
                        ...localUpdatedProducts,
                        [updatedProduct.id]: updatedProduct,
                    };
                }
            }

            if (deletedProductId) {
                localDeletedProductIds.add(deletedProductId);

                localCreatedProducts = localCreatedProducts.filter(
                    (product) => product.id !== deletedProductId
                );

                const updatedProducts = { ...localUpdatedProducts };
                delete updatedProducts[deletedProductId];
                localUpdatedProducts = updatedProducts;
            }

            setProducts((currentProducts) => applyLocalProductChanges(currentProducts));

            const localCreatedCount = localCreatedProducts.length;
            const localDeletedCount = localDeletedProductIds.size;

            setTotalProducts((currentTotal) =>
                Math.max(currentTotal + localCreatedCount - localDeletedCount, 0)
            );

            navigation.setParams({
                createdProduct: undefined,
                updatedProduct: undefined,
                deletedProductId: undefined,
            });
        }, [applyLocalProductChanges, navigation, route.params])
    );

    function handleRefresh() {
        setSkip(0);
        loadProducts({ nextSkip: 0, shouldRefresh: true });
    }

    function handleLoadMore() {
        const isSearchActive = Boolean(searchTerm.trim());

        if (
            isLoading ||
            isLoadingMore ||
            isRefreshing ||
            !hasMoreProducts ||
            isSearchActive
        ) {
            return;
        }

        loadProducts({
            nextSkip: skip,
            shouldAppend: true,
        });
    }

    function handleSelectCategory(category: string) {
        setSelectedCategory(category);
        setSkip(0);
    }

    function handleOpenDetails(product: Product) {
        navigation.navigate('ProductDetail', {
            productId: product.id,
            product,
        });
    }

    function handleCreateProduct() {
        navigation.navigate('ProductForm');
    }

    async function handleLogout() {
        await signOut();
    }

    if (isLoading && products.length === 0) {
        return <Loading message="Carregando produtos..." />;
    }

    //   function renderHeader() {
    //     return (
    //       <View style={styles.headerWrapper}>
    //         <View style={styles.topBar}>
    //           <View>
    //             <Text style={styles.appName}>MiniStock</Text>
    //             <Text style={styles.pageTitle}>Catálogo de produtos</Text>
    //             <Text style={styles.pageSubtitle}>
    //               Consulte, filtre e gerencie os produtos do estoque.
    //             </Text>
    //           </View>

    //           <TouchableOpacity
    //             style={styles.logoutButton}
    //             onPress={handleLogout}
    //             activeOpacity={0.85}
    //           >
    //             <Text style={styles.logoutButtonText}>Sair</Text>
    //           </TouchableOpacity>
    //         </View>

    //         <View style={styles.metricsRow}>
    //           <View style={styles.metricCard}>
    //             <Text style={styles.metricValue}>{products.length}</Text>
    //             <Text style={styles.metricLabel}>Produtos exibidos</Text>
    //           </View>

    //           <View style={styles.metricCard}>
    //             <Text style={styles.metricValue}>{totalProducts}</Text>
    //             <Text style={styles.metricLabel}>Resultados encontrados</Text>
    //           </View>
    //         </View>

    //         <View style={styles.filtersCard}>
    //           <TextInput
    //             style={styles.searchInput}
    //             placeholder="Buscar produto..."
    //             placeholderTextColor={colors.textSecondary}
    //             value={searchTerm}
    //             onChangeText={setSearchTerm}
    //             autoCapitalize="none"
    //             autoCorrect={false}
    //           />

    //           <ScrollView
    //             horizontal
    //             showsHorizontalScrollIndicator={false}
    //             contentContainerStyle={styles.categoriesContent}
    //           >
    //             <TouchableOpacity
    //               style={[
    //                 styles.categoryButton,
    //                 selectedCategory === 'all' && styles.categoryButtonActive,
    //               ]}
    //               onPress={() => handleSelectCategory('all')}
    //               activeOpacity={0.8}
    //             >
    //               <Text
    //                 style={[
    //                   styles.categoryButtonText,
    //                   selectedCategory === 'all' && styles.categoryButtonTextActive,
    //                 ]}
    //               >
    //                 Todas
    //               </Text>
    //             </TouchableOpacity>

    //             {categories.map((category) => (
    //               <TouchableOpacity
    //                 key={category}
    //                 style={[
    //                   styles.categoryButton,
    //                   selectedCategory === category && styles.categoryButtonActive,
    //                 ]}
    //                 onPress={() => handleSelectCategory(category)}
    //                 activeOpacity={0.8}
    //               >
    //                 <Text
    //                   style={[
    //                     styles.categoryButtonText,
    //                     selectedCategory === category &&
    //                       styles.categoryButtonTextActive,
    //                   ]}
    //                 >
    //                   {category}
    //                 </Text>
    //               </TouchableOpacity>
    //             ))}
    //           </ScrollView>

    //           <ErrorMessage message={errorMessage} />
    //         </View>
    //       </View>
    //     );
    //   }

    function renderHeader() {
        return (
            <View>
                <View style={styles.heroSection}>
                    <View style={styles.heroContent}>
                        <View style={styles.topBar}>
                            <View style={styles.headerTextBlock}>
                                <Text style={styles.appName}>MiniStock</Text>
                                <Text style={styles.pageTitle}>Catálogo de produtos</Text>
                                <Text style={styles.pageSubtitle}>
                                    Consulte, filtre e gerencie os produtos do estoque.
                                </Text>
                            </View>

                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={handleLogout}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.logoutButtonText}>Sair</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View style={styles.headerWrapper}>
                    <View style={styles.metricsRow}>
                        <View style={styles.metricCard}>
                            <Text style={styles.metricValue}>{products.length}</Text>
                            <Text style={styles.metricLabel}>Produtos exibidos</Text>
                        </View>

                        <View style={styles.metricCard}>
                            <Text style={styles.metricValue}>{totalProducts}</Text>
                            <Text style={styles.metricLabel}>Resultados encontrados</Text>
                        </View>
                    </View>

                    <View style={styles.filtersCard}>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar produto..."
                            placeholderTextColor={colors.textSecondary}
                            value={searchTerm}
                            onChangeText={setSearchTerm}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categoriesContent}
                        >
                            <TouchableOpacity
                                style={[
                                    styles.categoryButton,
                                    selectedCategory === 'all' && styles.categoryButtonActive,
                                ]}
                                onPress={() => handleSelectCategory('all')}
                                activeOpacity={0.8}
                            >
                                <Text
                                    style={[
                                        styles.categoryButtonText,
                                        selectedCategory === 'all' && styles.categoryButtonTextActive,
                                    ]}
                                >
                                    Todas
                                </Text>
                            </TouchableOpacity>

                            {categories.map((category) => (
                                <TouchableOpacity
                                    key={category}
                                    style={[
                                        styles.categoryButton,
                                        selectedCategory === category && styles.categoryButtonActive,
                                    ]}
                                    onPress={() => handleSelectCategory(category)}
                                    activeOpacity={0.8}
                                >
                                    <Text
                                        style={[
                                            styles.categoryButtonText,
                                            selectedCategory === category &&
                                            styles.categoryButtonTextActive,
                                        ]}
                                    >
                                        {category}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <ErrorMessage message={errorMessage} />
                    </View>
                </View>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <FlatList
                    data={products}
                    keyExtractor={(item) => String(item.id)}
                    ListHeaderComponent={renderHeader}
                    contentContainerStyle={[
                        styles.listContent,
                        products.length === 0 && styles.emptyListContent,
                    ]}
                    renderItem={({ item }) => (
                        <View style={styles.contentWrapper}>
                            <ProductCard product={item} onPress={handleOpenDetails} />
                        </View>
                    )}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={handleRefresh}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />
                    }
                    ListEmptyComponent={
                        <View style={styles.contentWrapper}>
                            <EmptyState
                                title="Nenhum produto encontrado"
                                message="Tente buscar por outro termo ou selecionar outra categoria."
                            />
                        </View>
                    }
                    ListFooterComponent={
                        isLoadingMore ? (
                            <View style={styles.footerLoading}>
                                <ActivityIndicator color={colors.primary} />
                            </View>
                        ) : null
                    }
                />

                <TouchableOpacity
                    style={styles.floatingButton}
                    onPress={handleCreateProduct}
                    activeOpacity={0.85}
                >
                    <Text style={styles.floatingButtonIcon}>+</Text>
                    <Text style={styles.floatingButtonText}>Novo produto</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        paddingBottom: 112,
    },
    emptyListContent: {
        flexGrow: 1,
    },
    contentWrapper: {
        width: '100%',
        maxWidth: 980,
        alignSelf: 'center',
        paddingHorizontal: spacing.md,
    },
    headerWrapper: {
        width: '100%',
        maxWidth: 980,
        alignSelf: 'center',
        paddingHorizontal: spacing.md,
        paddingTop: spacing.lg,
        paddingBottom: spacing.md,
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
    logoutButton: {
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
    logoutButtonText: {
        color: colors.textLight,
        fontSize: fontSize.sm,
        fontWeight: '900',
    },
    metricsRow: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    metricCard: {
        flex: 1,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadow,
    },
    metricValue: {
        color: colors.text,
        fontSize: 26,
        fontWeight: '900',
    },
    metricLabel: {
        marginTop: spacing.xs,
        color: colors.textSecondary,
        fontSize: fontSize.xs,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    filtersCard: {
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.md,
        ...shadow,
    },
    searchInput: {
        height: 50,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.background,
        color: colors.text,
        fontSize: fontSize.md,
    },
    categoriesContent: {
        gap: spacing.sm,
        paddingRight: spacing.md,
    },
    categoryButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: 999,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
    },
    categoryButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    categoryButtonText: {
        color: colors.textSecondary,
        fontSize: fontSize.sm,
        fontWeight: '800',
        textTransform: 'capitalize',
    },
    categoryButtonTextActive: {
        color: colors.textLight,
    },
    separator: {
        height: spacing.md,
    },
    footerLoading: {
        paddingVertical: spacing.lg,
    },
    floatingButton: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.md,
        minWidth: 142,
        height: 52,
        borderRadius: 999,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.primary,
        ...shadow,
    },
    floatingButtonIcon: {
        color: colors.textLight,
        fontSize: 24,
        lineHeight: 28,
        fontWeight: '900',
    },
    floatingButtonText: {
        color: colors.textLight,
        fontSize: fontSize.sm,
        fontWeight: '900',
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


});