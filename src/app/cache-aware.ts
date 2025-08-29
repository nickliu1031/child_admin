export interface CacheAware {
  onCacheAttach?(): void; // 被從快取 attach 回來時
  onCacheDetach?(): void; // 被 detach 要離開前
}