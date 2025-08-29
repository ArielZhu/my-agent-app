#!/bin/bash

# 应用部署脚本
# 用于快速部署到不同环境

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印彩色消息
print_message() {
    echo -e "${2:-$GREEN}$1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# 显示使用帮助
show_help() {
    echo "应用部署脚本"
    echo ""
    echo "用法: $0 [环境] [平台] [构建类型]"
    echo ""
    echo "环境:"
    echo "  staging     部署到预发布环境"
    echo "  production  部署到生产环境"
    echo ""
    echo "平台 (可选):"
    echo "  ios         仅构建 iOS"
    echo "  android     仅构建 Android"
    echo "  all         构建所有平台 (默认)"
    echo ""
    echo "构建类型 (可选):"
    echo "  preview     预览构建 (默认)"
    echo "  production  生产构建"
    echo ""
    echo "示例:"
    echo "  $0 staging"
    echo "  $0 production ios production"
    echo "  $0 staging android preview"
}

# 检查必要的工具
check_dependencies() {
    print_info "检查依赖工具..."
    
    if ! command -v eas &> /dev/null; then
        print_error "EAS CLI 未安装，请运行: npm install -g @expo/eas-cli"
        exit 1
    fi
    
    if ! command -v pnpm &> /dev/null; then
        print_error "PNPM 未安装，请运行: npm install -g pnpm"
        exit 1
    fi
    
    print_message "✅ 依赖检查完成"
}

# 验证 EAS 登录状态
check_eas_auth() {
    print_info "检查 EAS 认证状态..."
    
    if ! eas whoami &> /dev/null; then
        print_error "请先登录 EAS: eas login"
        exit 1
    fi
    
    print_message "✅ EAS 认证通过"
}

# 安装依赖
install_dependencies() {
    print_info "安装项目依赖..."
    pnpm install --frozen-lockfile
    print_message "✅ 依赖安装完成"
}

# 代码质量检查
quality_check() {
    print_info "执行代码质量检查..."
    
    # TypeScript 类型检查
    print_info "执行 TypeScript 类型检查..."
    pnpm run type-check
    
    # ESLint 检查
    print_info "执行 ESLint 检查..."
    pnpm run lint
    
    # 格式检查
    print_info "执行代码格式检查..."
    pnpm run format:check
    
    print_message "✅ 代码质量检查通过"
}

# EAS 构建
build_app() {
    local env=$1
    local platform=${2:-"all"}
    local build_type=${3:-"preview"}
    
    print_info "开始构建应用..."
    print_info "环境: $env, 平台: $platform, 构建类型: $build_type"
    
    # 构建命令
    if [ "$platform" = "all" ]; then
        eas build --profile $build_type --non-interactive
    else
        eas build --profile $build_type --platform $platform --non-interactive
    fi
    
    print_message "✅ 应用构建完成"
}

# OTA 更新
deploy_ota() {
    local env=$1
    local branch=$env
    
    print_info "发布 OTA 更新到 $env 环境..."
    
    # 获取当前版本信息
    local version=$(date '+%Y.%m.%d-%H%M%S')
    local commit=$(git rev-parse --short HEAD)
    local message="Deploy $version ($commit) to $env"
    
    eas update --branch $branch --message "$message"
    
    print_message "✅ OTA 更新发布完成"
    print_info "分支: $branch"
    print_info "版本: $version"
    print_info "提交: $commit"
}

# 主函数
main() {
    local env=$1
    local platform=${2:-"all"}
    local build_type=${3:-"preview"}
    
    # 参数验证
    if [ -z "$env" ]; then
        print_error "请指定部署环境"
        show_help
        exit 1
    fi
    
    if [ "$env" != "staging" ] && [ "$env" != "production" ]; then
        print_error "无效的环境: $env"
        show_help
        exit 1
    fi
    
    # 生产环境确认
    if [ "$env" = "production" ]; then
        print_warning "你正在部署到生产环境！"
        read -p "确认继续? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            print_info "部署已取消"
            exit 0
        fi
    fi
    
    print_message "🚀 开始部署到 $env 环境"
    
    # 执行部署流程
    check_dependencies
    check_eas_auth
    install_dependencies
    quality_check
    build_app $env $platform $build_type
    deploy_ota $env
    
    print_message "🎉 部署完成！"
    
    # 显示后续步骤
    if [ "$env" = "production" ]; then
        print_info "生产环境部署完成，建议执行以下操作："
        print_info "1. 测试应用功能"
        print_info "2. 如需发布到应用商店，请运行: pnpm run submit"
        print_info "3. 监控应用性能和错误日志"
    fi
}

# 处理帮助参数
if [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    show_help
    exit 0
fi

# 执行主函数
main "$@"
