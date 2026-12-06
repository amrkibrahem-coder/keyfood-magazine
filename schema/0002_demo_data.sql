-- بيانات تجريبية (مجلة كي فود فريش) — احذفها أو عدّلها من لوحة التحكم
INSERT OR IGNORE INTO settings(key,value) VALUES('store_name','كي فود فريش');
INSERT OR IGNORE INTO settings(key,value) VALUES('tagline','صارت سعودية');
INSERT OR IGNORE INTO settings(key,value) VALUES('logo','/img/logo.png');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_image','/img/ph/featured.svg');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_small','الافتتاح');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_big','الكبير');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_en','The Grand Opening');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_day','يوم الأحد');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_num','22');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_month','نوفمبر');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_month_en','November');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_year','2026');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_note','بعد العصر');
INSERT OR IGNORE INTO settings(key,value) VALUES('date_note2','لمدة 3 أيام');
INSERT OR IGNORE INTO settings(key,value) VALUES('offers_title','عروض الافتتاح');
INSERT OR IGNORE INTO settings(key,value) VALUES('offers_title_en','Opening Offers');
INSERT OR IGNORE INTO settings(key,value) VALUES('promo_title','جوائز وهدايا');
INSERT OR IGNORE INTO settings(key,value) VALUES('promo_sub','ومسرح وفعاليات للأطفال');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_promo_image','/img/ph/jars_mayo.svg');
INSERT OR IGNORE INTO settings(key,value) VALUES('cover_promo_text','وفر أكثر · Save More');
INSERT OR IGNORE INTO settings(key,value) VALUES('address','الرياض - حي الخليج
طريق الملك عبدالله');
INSERT OR IGNORE INTO settings(key,value) VALUES('social','keyfoodksa');
INSERT OR IGNORE INTO settings(key,value) VALUES('qr_url','');
INSERT OR IGNORE INTO settings(key,value) VALUES('validity','العروض حتى يوم الثلاثاء 24 نوفمبر أو حتى انتهاء الكمية');
INSERT OR IGNORE INTO settings(key,value) VALUES('follow_text','تابعوا حساباتنا .. وانتظروا مفاجآتنا');
INSERT OR IGNORE INTO settings(key,value) VALUES('qr_caption','نسعد بتواصلكم');
INSERT OR IGNORE INTO settings(key,value) VALUES('sticker_on','1');
INSERT OR IGNORE INTO settings(key,value) VALUES('sticker_1','خصم');
INSERT OR IGNORE INTO settings(key,value) VALUES('sticker_2','خيالي');
INSERT OR IGNORE INTO settings(key,value) VALUES('sticker_color','#7B1FA2');
INSERT OR IGNORE INTO settings(key,value) VALUES('c_primary','#6FAE2C');
INSERT OR IGNORE INTO settings(key,value) VALUES('c_dark','#609B22');
INSERT OR IGNORE INTO settings(key,value) VALUES('c_tag','#5FA324');
INSERT OR IGNORE INTO settings(key,value) VALUES('c_red','#D8352A');
INSERT OR IGNORE INTO settings(key,value) VALUES('c_blue','#2F59BE');
INSERT OR IGNORE INTO settings(key,value) VALUES('back_box1','شرفونا
مع
أطفالكم
نحتفل
معهم
مع نجوم فرقة
مقر النجوم
وفعاليات مسرح الطفل
خلال أيام الافتتاح');
INSERT OR IGNORE INTO settings(key,value) VALUES('back_box2','عالم كيفودي متكامل من
الحلويات والمقرمشات
والبسكوت والتسالي');
INSERT OR IGNORE INTO settings(key,value) VALUES('back_wordmark','/img/ph/keyfood_word.svg');
INSERT OR IGNORE INTO settings(key,value) VALUES('font_url','');
INSERT OR IGNORE INTO sections(id,name,name_en,color,text_color,icon,layout,banner,banner_en,sort) VALUES(1,'مخابز','Bakeries','#7B4A14','#FFFFFF','/img/ph/bread_board.svg','scatter','','',1);
INSERT OR IGNORE INTO sections(id,name,name_en,color,text_color,icon,layout,banner,banner_en,sort) VALUES(2,'أجبان وسلطات','Cheeses & Salads','#F5BC1B','#3A2A00','/img/ph/cheese_block.svg','tiles','إبدأ يومك صح الطازجة','Start your day the right way',2);
INSERT OR IGNORE INTO sections(id,name,name_en,color,text_color,icon,layout,banner,banner_en,sort) VALUES(3,'بهارات ومحامص','Spices & Roastery','#2F59BE','#FFFFFF','/img/ph/bowl_red.svg','scatter','مكسرات تتحمص طازجة كل يوم','',3);
INSERT OR IGNORE INTO sections(id,name,name_en,color,text_color,icon,layout,banner,banner_en,sort) VALUES(4,'لحوم طازجة','Fresh Meat','#D9371F','#FFFFFF','/img/ph/meat_cuts.svg','hero','','',4);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('أرز الفخامة 10 كجم',NULL,NULL,59.81,'للحبة','/img/ph/rice.svg','10 كجم','حبة لكل عميل',1,0,0,1,0);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('أرز الفخامة 5 كجم',NULL,NULL,29.81,'للحبة','/img/ph/rice.svg','5 كجم','حبة لكل عميل',1,0,0,1,1);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('سكر الأسرة (ناعم) 12 كجم',NULL,NULL,29.81,'للحبة','/img/ph/sugar.svg','','',1,0,0,1,2);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('زيت طبخ نباتي (دلال) 1.5 لتر',NULL,NULL,8.81,'للحبة','/img/ph/oil.svg','','',1,0,0,1,3);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('أرز بسمتي سيلا الخير 5 كجم',NULL,NULL,24.81,'للحبة','/img/ph/bag_green.svg','','',1,0,0,1,4);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('تشيز كيك (سان سبيستيان / البيكان / بلو بيري)',1,7,4.5,'للحبة','/img/ph/cheesecake_a.svg','','',0,0,1,1,5);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('فطيرة السميد بالجبن الموزيرلا والمحمرة',1,5,3.5,'للحبة','/img/ph/box_pastry.svg','','',0,0,1,1,6);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مشكل شرقي مع البقلاوة الفاخرة',1,65,45.5,'للكيلو','/img/ph/box_baklava.svg','','',0,0,1,1,7);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('معمول تمر بالقشطة',1,40,32.5,'للكيلو','/img/ph/box_maamoul1.svg','','',0,0,0,1,8);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('معمول قشطة بالفستق',1,40,32.5,'للكيلو','/img/ph/box_maamoul2.svg','','',0,0,0,1,9);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('علبة كوكيز كلاسيك',1,16,11.5,'للباكت 5 حبات','/img/ph/cookies.svg','','',0,0,0,1,10);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('سينابون طازج (ميني)',1,12,8.5,'للحبة','/img/ph/cinnabon.svg','','',0,0,0,1,11);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('توست طازج',1,6,4.5,'للكيس','/img/ph/toast_board.svg','','',0,0,0,1,12);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('خبز الحبة الكاملة مع زيت الزيتون',1,3,2,'للحبة','/img/ph/bread_board.svg','','',0,0,0,1,13);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مشلتت أبيض',1,5,4,'للحبة','/img/ph/mshaltat1.svg','','',0,0,1,1,14);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مشلتت الحبة الكاملة',1,8,6,'للحبة','/img/ph/mshaltat2.svg','','',0,0,1,1,15);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('شيدر إنجليزي',2,35,19.5,'للكيلو','/img/ph/cheese_cheddar.svg','','',0,0,0,1,16);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('دانا بلو الدنماركية',2,47.5,37,'للكيلو','/img/ph/cheese_dana.svg','','',0,0,0,1,17);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('فلفل أخضر',2,19.5,14,'للكيلو','/img/ph/bowl_green.svg','','',0,0,0,1,18);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مفروكة بالمكسرات',2,19,14,'للكيلو','/img/ph/mafrooka_plate.svg','','',0,0,0,1,19);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('دنماركية إيدام',2,34,25.5,'للكيلو','/img/ph/cheese_edam.svg','','',0,0,0,1,20);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('زيتون أخضر',2,12,7.5,'للكيلو','/img/ph/olives_bowl.svg','','',0,0,0,1,21);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لبنة البستو',2,24.5,19.5,'للكيلو','/img/ph/labneh_plate.svg','','',0,0,0,1,22);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لبنة المورتدلا',2,25,19.5,'للكيلو','/img/ph/labneh_tray.svg','','',0,0,0,1,23);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('جبنة دنماركي',2,11,6.5,'للكيلو','/img/ph/cheese_board_a.svg','','',0,0,0,1,24);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('جبنة بيضاء بالنعناع',2,19.5,14,'للكيلو','/img/ph/cheese_board_b.svg','','',0,0,0,1,25);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('جبنة فيتا',2,11,4.95,'للكيلو','/img/ph/feta_board.svg','','',0,0,0,1,26);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قشطة (كيلو)',2,11,6,'للكيلو','/img/ph/qishta_bowl.svg','','',0,0,0,1,27);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة الشيوخ الذهبية 500 جرام',3,37,30,'للحبة','/img/ph/tin_gold.svg','','',0,0,1,1,28);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة بيشة 500 جرام',3,28.75,19.99,'للحبة','/img/ph/jar_coffee_b.svg','','',0,0,0,1,29);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة كيف القيصر 500 جرام',3,28.75,19.99,'للحبة','/img/ph/jar_coffee_a.svg','','',0,0,0,1,30);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة مختصة 250 جرام',3,29,19.99,'للحبة','/img/ph/coffee_bag_black.svg','','البني - كولومبي - برازيلي',0,0,0,1,31);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بهارات مشكلة',3,26,19.99,'للحبة','/img/ph/bowl_red.svg','','',0,0,0,1,32);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('هيل أمريكي 1 كيلو',3,165,139,'للكيلو','/img/ph/bowl_cardamom.svg','','',0,0,0,1,33);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة تركي 1 كيلو',3,46,36,'للكيلو','/img/ph/bowl_beans.svg','','',0,0,0,1,34);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('قهوة كيف القيصر 1 كيلو',3,50,39.99,'للكيلو','/img/ph/pouch_kraft.svg','','قهوة سعودية',0,0,1,1,35);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مكسرات',3,11,7.5,'للكيلو','/img/ph/bowl_nuts.svg','','',0,0,0,1,36);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مصري',3,50,39,'للكيلو','/img/ph/bowl_white.svg','','',0,0,0,1,37);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مكسرات ياباني وتركي 1 كيلو',3,36,28,'للكيلو','/img/ph/bowl_green.svg','','',0,0,0,1,38);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بهارات دروازة منوع',3,14,6.9,'للعلبة','/img/ph/cans_three.svg','','',0,0,1,1,39);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('طحينية سمسم 300 جرام',3,12,7.95,'للحبة','/img/ph/tahini_bottle.svg','','',0,0,0,1,40);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بهارات القصيم 1 كيلو',3,34.5,27.5,'للكيلو','/img/ph/bowl_red.svg','','',0,0,0,1,41);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('مخاليط ومشكلة 1 كيلو',3,20,14,'للكيلو','/img/ph/bowl_nuts.svg','','',0,0,0,1,42);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لحم حاشي مع العظم',4,75,60,'للكيلو','/img/ph/meat_camel.svg','','',0,0,0,1,43);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لحم غنم نعيمي مع العظم',4,80,65,'للكيلو','/img/ph/meat_sheep.svg','','',0,0,1,1,44);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لحم عجل مع العظم',4,55,45,'للكيلو','/img/ph/meat_calf.svg','','',0,0,1,1,45);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('لحم حاشي بدون عظم',4,75,65,'للكيلو','/img/ph/meat_cuts.svg','','',0,0,0,1,46);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بسكويت اوريو مارفل (اوريو) 36.8 جرام',NULL,NULL,9.81,'1 باكت','/img/ph/oreo_blue.svg','','',0,1,0,1,47);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بسكويت بكريمة الشوكولاتة (اوريو) 36.8 جرام',NULL,NULL,9.81,'1 باكت','/img/ph/oreo_blue2.svg','','',0,1,0,1,48);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('بسكويت كراكر مالح (ريتز) 49.5 جرام',NULL,NULL,11.81,'1 باكت','/img/ph/ritz_red.svg','','',0,1,0,1,49);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('اصابع ويفر محشوة بكريمة والبندق (ريكو) 17.5 جرام',NULL,NULL,9.81,'1 باكت','/img/ph/rico_box1.svg','','',0,1,0,1,50);
INSERT INTO products(name,section_id,old_price,new_price,unit,image,size_label,note,on_cover,on_back,highlight,in_magazine,sort) VALUES('اصابع ويفر محشوة بكريمة وشوكولاتة (ريكو) 17.5 جرام',NULL,NULL,9.81,'1 باكت','/img/ph/rico_box2.svg','','',0,1,0,1,51);
