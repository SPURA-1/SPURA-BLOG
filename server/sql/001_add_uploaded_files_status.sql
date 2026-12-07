-- 软删除需要状态字段，原表建表时没有，这里补一列（默认 1 = 正常）
ALTER TABLE `uploaded_files`
  ADD COLUMN `status` TINYINT(4) NOT NULL DEFAULT 1 COMMENT '1-正常, 0-已删除' AFTER `file_path`;