// 首页相关的 API 服务
export class HomeService {
  static async getHomeData() {
    // 模拟 API 调用
    const response = await fetch('/api/home');
    return response.json();
  }

  static async getUserStats() {
    // 模拟获取用户统计数据
    return {
      totalViews: 1234,
      totalLikes: 567,
      totalShares: 89,
    };
  }
}
