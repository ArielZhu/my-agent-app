// 个人中心相关的 API 服务
export class ProfileService {
  static async getUserProfile() {
    // 模拟获取用户信息
    return {
      id: '1',
      name: '用户名',
      email: 'user@example.com',
      avatar: '',
      settings: {},
    };
  }

  static async updateProfile(profileData: any) {
    // 模拟更新用户信息
    return profileData;
  }
}
