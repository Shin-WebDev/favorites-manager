// 标签树节点类型
export interface TagTree {
  id: string;
  name: string; // 显示名称（简化后的）
  fullPath?: string; // 完整路径（用于逻辑判断）
  icon?: any;
  count?: number;
  isPinned?: boolean;
  type?: string;
  url?: string;
  favicon?: string;
  children?: TagTree[];
}
