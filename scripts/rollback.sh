#!/bin/bash

# 回滚脚本 - 简化版
# 用于快速回滚应用版本

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

show_help() {
    echo "应用回滚脚本"
    echo ""
    echo "用法: $0 [操作] [环境]"
    echo ""
    echo "操作:"
    echo "  list        列出可回滚的版本"
    echo "  rollback    执行回滚操作"
    echo ""
    echo "环境:"
    echo "  staging     预发布环境"
    echo "  production  生产环境"
    echo ""
    echo "示例:"
    echo "  $0 list staging"
    echo "  $0 rollback production"
}

# 列出可用的更新版本
list_updates() {
    local env=$1
    
    print_info "获取 $env 环境的更新历史..."
    
    # 注意：这需要根据实际的 EAS CLI 命令调整
    # 目前 EAS 还没有直接的回滚命令，这里提供一个框架
    
    print_warning "当前 EAS 不支持直接列出更新历史"
    print_info "请通过以下方式获取更新信息："
    print_info "1. 访问 Expo 控制台: https://expo.dev/"
    print_info "2. 选择你的项目"
    print_info "3. 查看 Updates 标签页"
    print_info "4. 选择要回滚到的版本 ID"
}

# 执行回滚
execute_rollback() {
    local env=$1
    
    print_warning "你正在回滚 $env 环境的应用！"
    
    if [ "$env" = "production" ]; then
        print_error "⚠️  生产环境回滚是高风险操作！"
        read -p "确认继续? (yes/NO): " -r
        if [ "$REPLY" != "yes" ]; then
            print_info "回滚已取消"
            exit 0
        fi
    fi
    
    print_info "请手动执行以下步骤进行回滚："
    echo ""
    print_info "方法1: 重新发布之前的版本"
    echo "  1. git checkout <previous-commit>"
    echo "  2. eas update --branch $env --message 'Rollback to previous version'"
    echo ""
    print_info "方法2: 使用紧急修复分支"
    echo "  1. git checkout -b hotfix/rollback-$(date +%Y%m%d)"
    echo "  2. 恢复到稳定版本的代码"
    echo "  3. eas update --branch $env --message 'Emergency rollback'"
    echo ""
    print_warning "回滚后请立即:"
    echo "  1. 测试核心功能"
    echo "  2. 通知相关团队"
    echo "  3. 分析问题原因"
    echo "  4. 准备修复方案"
}

# 紧急回滚（自动执行最简单的回滚）
emergency_rollback() {
    local env=$1
    
    print_error "🚨 执行紧急回滚！"
    
    # 获取上一个提交
    local previous_commit=$(git rev-parse HEAD~1)
    local current_branch=$(git branch --show-current)
    
    print_info "当前分支: $current_branch"
    print_info "回滚到提交: $previous_commit"
    
    # 创建紧急回滚分支
    local rollback_branch="hotfix/emergency-rollback-$(date +%Y%m%d-%H%M%S)"
    git checkout -b $rollback_branch
    
    # 重置到上一个提交
    git reset --hard $previous_commit
    
    # 发布更新
    print_info "发布紧急回滚版本..."
    eas update --branch $env --message "Emergency rollback from $(git rev-parse --short HEAD)"
    
    print_message "✅ 紧急回滚完成"
    print_warning "请立即测试应用并通知团队！"
    
    # 切回原分支
    git checkout $current_branch
}

main() {
    local action=$1
    local env=$2
    
    if [ -z "$action" ] || [ -z "$env" ]; then
        print_error "请指定操作和环境"
        show_help
        exit 1
    fi
    
    if [ "$env" != "staging" ] && [ "$env" != "production" ]; then
        print_error "无效的环境: $env"
        show_help
        exit 1
    fi
    
    case $action in
        "list")
            list_updates $env
            ;;
        "rollback")
            execute_rollback $env
            ;;
        "emergency")
            emergency_rollback $env
            ;;
        *)
            print_error "无效的操作: $action"
            show_help
            exit 1
            ;;
    esac
}

if [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    show_help
    exit 0
fi

main "$@"
