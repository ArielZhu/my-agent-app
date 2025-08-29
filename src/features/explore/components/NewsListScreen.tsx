import { ThemedText } from '@/src/shared/components/ui/ThemedText';
import { ThemedView } from '@/src/shared/components/ui/ThemedView';
import { queryKeys } from '@/src/shared/lib/react-query';
import { useAppTheme } from '@/src/shared/theme';
import { useInfiniteQuery } from '@tanstack/react-query';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_WIDTH = SCREEN_WIDTH - 32;
const IMAGE_HEIGHT = IMAGE_WIDTH * 0.6;

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  imageUrl: string;
  category: string;
  publishedAt: string;
  readTime: number;
  author: {
    name: string;
    avatar: string;
  };
  stats: {
    views: number;
    likes: number;
    comments: number;
  };
}

interface NewsResponse {
  data: NewsItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// 模拟API获取新闻数据
const fetchNews = async ({ pageParam = 1 }): Promise<NewsResponse> => {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 1000));

  // 模拟数据
  const categories = ['科技', '财经', '娱乐', '体育', '政治', '国际'];
  const imageUrls = [
    'https://picsum.photos/800/480?random=1',
    'https://picsum.photos/800/480?random=2',
    'https://picsum.photos/800/480?random=3',
    'https://picsum.photos/800/480?random=4',
    'https://picsum.photos/800/480?random=5',
  ];

  const data: NewsItem[] = Array.from({ length: 10 }, (_, index) => {
    const id = (pageParam - 1) * 10 + index + 1;
    return {
      id: id.toString(),
      title: `这是第${id}条新闻标题 - ${categories[index % categories.length]}新闻热点`,
      summary: '这是新闻摘要内容，描述了新闻的主要内容和要点，让用户快速了解新闻核心信息。',
      imageUrl: imageUrls[index % imageUrls.length] + `&id=${id}`,
      category: categories[index % categories.length],
      publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      readTime: Math.floor(Math.random() * 10) + 2,
      author: {
        name: `记者${index + 1}`,
        avatar: `https://picsum.photos/100/100?random=${index + 100}`,
      },
      stats: {
        views: Math.floor(Math.random() * 10000) + 1000,
        likes: Math.floor(Math.random() * 1000) + 50,
        comments: Math.floor(Math.random() * 200) + 10,
      },
    };
  });

  return {
    data,
    pagination: {
      currentPage: pageParam,
      totalPages: 10,
      hasMore: pageParam < 10,
    },
  };
};

export default function NewsListScreen() {
  const theme = useAppTheme();
  const flatListRef = useRef<FlatList>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isLoading } =
    useInfiniteQuery({
      queryKey: queryKeys.news.list({ category: selectedCategory }),
      queryFn: fetchNews,
      getNextPageParam: lastPage =>
        lastPage.pagination.hasMore ? lastPage.pagination.currentPage + 1 : undefined,
      initialPageParam: 1,
    });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const categories = ['全部', '科技', '财经', '娱乐', '体育', '政治', '国际'];

  const newsItems = data?.pages.flatMap(page => page.data) ?? [];

  const handleCategoryPress = useCallback((category: string) => {
    const newCategory = category === '全部' ? null : category;
    setSelectedCategory(newCategory);
    // 滚动到顶部
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const formatTime = (dateString: string) => {
    const now = new Date();
    const publishedDate = new Date(dateString);
    const diffInHours = (now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return '刚刚';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}小时前`;
    } else {
      return `${Math.floor(diffInHours / 24)}天前`;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}万`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  const renderCategory = ({ item }: { item: string }) => {
    const isSelected = (item === '全部' && !selectedCategory) || item === selectedCategory;

    return (
      <TouchableOpacity
        style={[
          styles.categoryChip,
          {
            backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
          },
        ]}
        onPress={() => handleCategoryPress(item)}
      >
        <Text
          style={[
            styles.categoryText,
            { color: isSelected ? theme.colors.background : theme.colors.text },
          ]}
        >
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderNewsItem = ({ item, index }: { item: NewsItem; index: number }) => (
    <TouchableOpacity style={[styles.newsCard, { backgroundColor: theme.colors.surface }]}>
      {/* 新闻图片 */}
      <Image source={{ uri: item.imageUrl }} style={styles.newsImage} resizeMode="cover" />

      {/* 分类标签 */}
      <View style={[styles.categoryLabel, { backgroundColor: theme.colors.primary }]}>
        <Text style={[styles.categoryLabelText, { color: theme.colors.background }]}>
          {item.category}
        </Text>
      </View>

      {/* 新闻内容 */}
      <View style={styles.newsContent}>
        <ThemedText type="subtitle" style={styles.newsTitle} numberOfLines={2}>
          {item.title}
        </ThemedText>

        <ThemedText style={styles.newsSummary} numberOfLines={3}>
          {item.summary}
        </ThemedText>

        {/* 作者信息 */}
        <View style={styles.authorInfo}>
          <Image source={{ uri: item.author.avatar }} style={styles.authorAvatar} />
          <View style={styles.authorDetails}>
            <Text style={[styles.authorName, { color: theme.colors.text }]}>
              {item.author.name}
            </Text>
            <Text style={[styles.publishTime, { color: theme.colors.textSecondary }]}>
              {formatTime(item.publishedAt)} · {item.readTime}分钟阅读
            </Text>
          </View>
        </View>

        {/* 统计信息 */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
              👁 {formatNumber(item.stats.views)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
              👍 {formatNumber(item.stats.likes)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
              💬 {formatNumber(item.stats.comments)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>加载更多...</Text>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>暂无新闻数据</Text>
    </View>
  );

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>加载中...</Text>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* 分类筛选 */}
      <View style={[styles.categoriesContainer, { backgroundColor: theme.colors.background }]}>
        <FlatList
          horizontal
          data={categories}
          renderItem={renderCategory}
          keyExtractor={item => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* 新闻列表 */}
      <FlatList
        ref={flatListRef}
        data={newsItems}
        renderItem={renderNewsItem}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={newsItems.length === 0 ? styles.emptyContent : undefined}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoriesList: {
    paddingHorizontal: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  newsCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  newsImage: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
  },
  categoryLabel: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  newsContent: {
    padding: 16,
  },
  newsTitle: {
    marginBottom: 8,
    lineHeight: 22,
  },
  newsSummary: {
    marginBottom: 12,
    lineHeight: 20,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '500',
  },
  publishTime: {
    fontSize: 12,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
  },
  footerLoader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyContent: {
    flexGrow: 1,
  },
  emptyText: {
    fontSize: 16,
  },
});
