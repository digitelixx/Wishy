-- Add HTML and CSS template columns to templates table
ALTER TABLE `templates` ADD COLUMN `html_content` text;
ALTER TABLE `templates` ADD COLUMN `css_content` text;
