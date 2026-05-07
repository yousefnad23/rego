
ALTER TABLE public.orders 
  ADD COLUMN IF NOT EXISTS tracking_number text,
  ADD COLUMN IF NOT EXISTS shipping_carrier text,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS payment_intent_id text;

INSERT INTO public.products (name, description, price, compare_at_price, image_url, category, stock, featured) VALUES
('سماعات لاسلكية برو', 'سماعات بلوتوث بجودة صوت استثنائية وعزل ضوضاء نشط، بطارية تدوم 30 ساعة.', 1499, 1999, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', 'إلكترونيات', 25, true),
('ساعة ذكية إصدار X', 'ساعة ذكية بشاشة AMOLED ومتابعة صحية كاملة ومقاومة للماء.', 2299, 2799, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', 'إلكترونيات', 15, true),
('حقيبة ظهر فاخرة', 'حقيبة جلدية متينة بتصميم عصري ومساحة لجهاز لابتوب 16 بوصة.', 899, 1299, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', 'أزياء', 40, true),
('حذاء رياضي إصدار محدود', 'حذاء رياضي خفيف ومريح بتصميم أنيق مناسب للجري والاستخدام اليومي.', 1199, 1599, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', 'أزياء', 30, false),
('عطر شرقي فاخر', 'عطر بنفحات الورد والعود يدوم طوال اليوم.', 750, 999, 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80', 'عطور', 50, true),
('نظارة شمسية كلاسيكية', 'نظارة شمسية بحماية UV400 وإطار خفيف.', 499, 699, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', 'إكسسوارات', 60, false),
('كاميرا ميرورلس', 'كاميرا احترافية بدقة 24 ميجابكسل وتسجيل فيديو 4K.', 12999, 14999, 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&q=80', 'إلكترونيات', 8, true),
('شنطة سفر', 'شنطة سفر بعجلات 360 درجة ومقاومة للماء.', 1599, 1999, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', 'سفر', 20, false);
