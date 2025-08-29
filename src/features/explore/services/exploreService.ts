// 探索页面相关的 API 服务
export class ExploreService {
  static async getExploreItems() {
    // 模拟 API 调用
    return {
      trending: [],
      recent: [],
      popular: [],
    };
  }

  static async searchItems(query: string) {
    // 模拟搜索功能
    return {
      results: [],
      query,
      total: 0,
    };
  }
}
