import { AspectRatio, Option, TextEffect, VideoModelOption, VideoAspectRatio } from './types';

export const GENDERS: Option[] = [
  { value: 'Nữ', label: 'Nữ' },
  { value: 'Nam', label: 'Nam' },
];

export const AGE_GROUPS: Option[] = [
  { value: 'Sơ sinh dưới 1 tuổi', label: 'Sơ sinh (dưới 1 tuổi)' },
  { value: 'Trẻ em 7-10 tuổi', label: 'Trẻ em (7-10)' },
  { value: 'Thiếu niên 15-18 tuổi', label: 'Thiếu niên (15-18)' },
  { value: 'Thanh Niên 18-25 tuổi', label: 'Thanh Niên (18-25)' },
  { value: 'Trung Niên 35-45 tuổi', label: 'Trung Niên (35-45)' },
  { value: 'Cao Tuổi trên 65 tuổi', label: 'Cao Tuổi (Trên 65)' },
];

export const BODY_TYPES: Option[] = [
  { value: 'Thân hình chuẩn', label: 'Chuẩn (Standard)' },
  { value: 'Thân hình mảnh mai', label: 'Mảnh mai (Slim)' },
  { value: 'Thân hình đầy đặn', label: 'Đầy đặn (Curvy)' },
  { value: 'Thân hình cơ bắp', label: 'Cơ bắp (Fit)' },
];

export const USE_IMAGE_HAIR = 'USE_IMAGE_HAIR';

export const HAIR_STYLES: Option[] = [
    { value: USE_IMAGE_HAIR, label: 'Giữ nguyên tóc của mẫu trong ảnh' },
    // Female styles with color
    { value: 'Tóc dài thẳng, đen mượt truyền thống', label: 'Tóc dài thẳng, Đen' },
    { value: 'Tóc dài uốn xoăn lơi, màu nâu tây', label: 'Tóc xoăn lơi, Nâu tây' },
    { value: 'Tóc layer tầng hiện đại, màu nâu hạt dẻ', label: 'Tóc Layer, Nâu hạt dẻ' },
    { value: 'Tóc búi cao gọn gàng, sang trọng', label: 'Tóc búi cao' },
    { value: 'Tóc ngắn ngang vai, uốn cụp trẻ trung', label: 'Tóc ngắn, Uốn cụp' },
    { value: 'Tóc buộc đuôi ngựa năng động', label: 'Tóc đuôi ngựa' },
    // Male styles
    { value: 'Tóc Undercut vuốt ngược lịch lãm', label: 'Tóc Undercut (Nam)' },
    { value: 'Tóc layer Hàn Quốc lãng tử', label: 'Tóc Layer (Nam)' },
    { value: 'Tóc Side Part 7/3 cổ điển', label: 'Tóc Side Part (Nam)' },
];


export const SCENE_SUGGESTIONS: string[] = [
  'Ngẫu nhiên',
  'Phố phường Việt Nam (Năng động)',
  'Cafe Sài Gòn (Trendy)',
  'Hà Nội Phố Cổ (Vintage)',
  'Du lịch Đà Lạt (Thơ mộng)',
  'Bãi biển Nhiệt đới (Summer)',
  'Studio Lookbook (Chuyên nghiệp)',
  'Sảnh Luxury (Sang chảnh)',
  'Sân vườn Biệt thự (Chill)',
];

// --- 50+ MASTER PROMPTS FOR FASHION (Categorized) ---
export const FASHION_PROMPT_ENHANCERS: Record<string, string[]> = {
    'Phố phường Việt Nam (Năng động)': [
        'Walking confidently on a sunny modern street in Ho Chi Minh City, radiant smile, holding a bubble tea, vibrant and energetic atmosphere. Fair skin, beautiful face.',
        'Standing near the Opera House, confident fashion pose, sunglasses, bright natural lighting, chic urban vibe. Model with glowing skin.',
        'Crossing a busy street with motorcycles blurred in the background, hair flowing in the wind, dynamic movement, happy expression. Trendy outfit.',
        'Posing against a colorful street art wall, playful smile, youthful energy, bright colors, street style photography.',
        'Walking on the sidewalk under green trees, dappled sunlight, looking back at the camera with a dazzling smile. Fresh and natural look.',
        'Standing by a modern glass building, power pose, business chic style, confident gaze, sharp focus on the outfit.',
        'Candid shot laughing with friends (implied), natural street setting, blurry city background, genuine joy.',
        'Holding shopping bags, walking excitedly down a shopping street, lifestyle fashion vibe, high energy.',
        'Leaning against a motorbike, cool attitude, modern Vietnamese youth style, late afternoon golden hour.',
        'Step walking motion, looking straight at camera, confident stride, urban city background, fashion week vibe.'
    ],
    'Cafe Sài Gòn (Trendy)': [
        'Sitting at a trendy sidewalk cafe, holding a coffee cup, laughing naturally, soft morning light, green plants in background. Fair skin.',
        'Working on a laptop in a minimalist white cafe, looking up and smiling, smart casual look, bright and airy composition.',
        'Standing by the glass window of a coffee shop, reflection of the city, moody but elegant, holding a pastry.',
        'Sitting on a high stool, legs crossed elegantly, showcasing shoes and pants, sipping tea, relaxed and stylish.',
        'Candid moment checking phone and smiling, modern cafe interior, warm lighting, relatable lifestyle shot.',
        'Leaning on the cafe counter, interacting with the barista (implied), friendly and approachable vibe.',
        'Enjoying a brunch date, bright food on table, happy expression, focus on upper body outfit details.',
        'Reading a magazine in a cozy corner, soft sunlight hitting the face, peaceful and beautiful.',
        'Walking out of a coffee shop with a takeaway cup, dynamic motion, busy morning vibe, confident.',
        'Selfie style angle (but professional shot), winking or playful expression, cafe background, fun and engaging.'
    ],
    'Hà Nội Phố Cổ (Vintage)': [
        'Walking in the Old Quarter, yellow colonial walls background, wearing stylish outfit, blending modern fashion with traditional setting.',
        'Sitting on a small stool for street tea (Tra Da), laughing, candid and authentic Vietnamese vibe.',
        'Standing near Hoan Kiem Lake, red bridge in distance, soft overcast soft light, poetic and gentle look.',
        'Posing with a bicycle full of flowers, romantic and dreamy, soft focus, fair skin, elegant pose.',
        'Walking on Phan Dinh Phung street with falling leaves, ray of sunlight, cinematic and nostalgic.',
        'Leaning against an old wooden door, textured background, vintage film color grade, fashionable contrast.',
        'Wearing Ao Dai (or modern dress) near the Cathedral, wide shot, architectural beauty, confident stance.',
        'Walking through a small alleyway, shaft of light, moody and artistic, highlighting fabric texture.',
        'Sitting at a balcony overlooking the street, drinking egg coffee, relaxed and enjoying the view.',
        'Holding a lotus flower bouquet, traditional yet modern beauty, soft lighting, focus on face and dress.'
    ],
    'Du lịch Đà Lạt (Thơ mộng)': [
        'Standing in a pine forest, sunlight filtering through trees, dreamy and ethereal, breathing fresh air. Fair glowing skin.',
        'Walking in a hydrangea flower field, bright blue flowers, happy and free, wide angle shot.',
        'Sitting by Tuyen Lam lake, calm water background, pensive but beautiful, sunset golden hour.',
        'Wearing winter fashion (if applicable) or cozy layers, holding a hot drink, misty morning atmosphere.',
        'Posing at a vintage wooden homestay, rustic vibe, warm tones, comfortable and chill.',
        'Running freely on a green hill, wind in hair, back view turning head, sense of freedom.',
        'Picnic setup on grass, reading a book, relaxed pose, cottagecore aesthetic.',
        'Standing near a vintage train station, retro travel style, luggage prop, adventurous vibe.',
        'Looking out from a high viewpoint over the city, clouds and mountains, epic travel fashion shot.',
        'Walking on a wooden bridge, symmetry, soft pastel colors, romantic holiday vibe.'
    ],
    'Studio Lookbook (Chuyên nghiệp)': [
        'High-end studio shot, cyclorama wall, softbox lighting, confident power pose, hands on hips. Focus on garment fit.',
        'Clean white background, model jumping or moving, freezing motion, hair flying, dynamic and fun.',
        'Beauty portrait, close up on face and collar, flawless skin, sparkling eyes, professional makeup.',
        'Sitting on a white cube, geometric pose, modern and edgy, looking directly at camera.',
        'Warm beige background, monochromatic outfit, soft shadows, elegant and sophisticated.',
        'Dramatic lighting, spotlight on the product, moody and expensive look, serious fashion expression.',
        'Playful pose with props (flowers or balloons), bright colors, commercial and happy.',
        'Full body shot walking towards camera, studio setting, confident stride, looking tall and slender.',
        'Back view turning around, smiling over shoulder, showcasing back details of the outfit.',
        'Detailed macro shot of fabric texture, hand touching the material, high quality product photography.'
    ],
    'Sảnh Luxury (Sang chảnh)': [
        'Walking in a luxury hotel lobby, marble floors, chandeliers, looking rich and sophisticated. High fashion.',
        'Sitting on a velvet sofa, crossing legs, holding a glass of wine, evening gown or party wear.',
        'Standing on a grand staircase, trailing fabric, princess vibes, wide cinematic angle.',
        'Leaning against a luxury car, confident attitude, sunglasses, expensive lifestyle aesthetic.',
        'Walking out of a high-end brand store, shopping bags, successful and happy.',
        'Rooftop bar at night, city lights bokeh background, holding a cocktail, party vibe.',
        'Waiting at an elevator, mirrored reflection, sharp suit or dress, clean lines.',
        'Lounging by a resort pool, sunglasses, hat, relaxing luxury vacation mode.',
        'Walking down a red carpet (implied), camera flashes, confident smile, celebrity look.',
        'Fine dining setting, candle light, elegant posture, romantic dinner date outfit.'
    ],
    'Sân vườn Biệt thự (Chill)': [
        'Relaxing in a lush green garden, sunlight filtering through leaves, natural and healthy glow.',
        'Sitting on a swing, playful and young, laughing, bright summer colors.',
        'Watering plants or touching flowers, connection with nature, gentle and soft.',
        'Walking on a stone path, casual chic outfit, barefoot or sandals, comfortable vibe.',
        'Reading a book on a sun lounger, peaceful afternoon, tea cup, lifestyle photography.',
        'Playing with a pet (dog/cat), candid happiness, genuine smile, family friendly vibe.',
        'Yoga or stretching pose (if activewear), fitness body, healthy lifestyle.',
        'Having a garden tea party, bright white tablecloth, elegant and ladylike.',
        'Leaning against a tree, dappled light on face, artistic portrait.',
        'Walking through a gate, welcoming and inviting, wide smile.'
    ],
    'Bãi biển Nhiệt đới (Summer)': [
        'Walking along the white sand beach, wind blowing dress, blue sky, freedom and joy.',
        'Playing with water, splashing, laughing, wet hair, sexy and fun.',
        'Lying on a beach towel, sunbathing, sunglasses, top down view, summer vacation.',
        'Standing against the sunset ocean, golden silhouette, romantic and warm.',
        'Leaning on a palm tree, tropical vibes, coconut in hand, fresh and cool.',
        'Walking on a wooden pier, infinite horizon, calm and peaceful.',
        'Wearing a wide brim hat, looking at the sea, elegant resort wear.',
        'Running towards the water, dynamic movement, happy energy.',
        'Close up with tropical flowers, bright colors, summer makeup look.',
        'Sitting at a beach bar, colorful drink, laughing with friends context.'
    ],
     'Ngẫu nhiên': [
        'Street style candid, walking and laughing, blurred city background, vibrant colors.',
        'Studio shot, clean white background, confident pose, focus on outfit.',
        'Cafe setting, drinking coffee, looking out window, pensive and stylish.',
        'Nature vibe, green grass, sunlight, fresh and airy.',
        'Luxury lobby, marble floor, high heels, sophisticated look.',
        'Vintage alley, textured walls, moody lighting, artistic fashion.',
        'Beach sunset, warm glow, wind in hair, romantic.',
        'Night city lights, bokeh effect, neon signs, edgy and cool.',
        'Minimalist architecture, concrete wall, clean lines, modern.',
        'Flower field, soft focus, dreamy and feminine.'
    ]
};

// --- STYLE ENHANCERS (Refined for "Vietnam & Cheerful") ---
export const STYLE_PROMPT_ENHANCERS: Record<string, string[]> = {
    'Tự nhiên': [
        'Phong cách ảnh đời thường, cười tươi rạng rỡ, bắt trọn khoảnh khắc tự nhiên nhất. Ánh sáng mặt trời dịu nhẹ, da trắng hồng. Cheerful lifestyle photography, candid laughter, natural sunlight, fair glowing skin.',
        'Candid shot, walking naturally, looking away and smiling, happy vibe. Soft focus background. Không diễn, tự nhiên, vui vẻ.',
        'Chụp lén (Paparazzi style) nhưng đẹp, thần thái tự tin, đang di chuyển. Dynamic motion, confident vibe.',
        'Tương tác với ống kính, cười tít mắt, tạo cảm giác thân thiện, dễ gần. Friendly and approachable, eye contact.',
        'Ánh sáng trong veo, màu ảnh tươi sáng (pastel), cảm giác thanh xuân. Youthful, fresh, airy lighting.'
    ],
    'Studio': [
        'Chụp Studio phông trơn, ánh sáng beauty tôn da trắng, trang phục sắc nét từng chi tiết. Clean studio lighting, sharp focus on fabric.',
        'Lookbook thời trang cao cấp, tạo dáng chuyên nghiệp (High Fashion), thần thái sang chảnh. Professional pose, luxury look.',
        'Ánh sáng nghệ thuật, tạo khối gương mặt, dáng đứng quyền lực. Dramatic lighting, confident power pose.',
        'Chụp toàn thân, tỷ lệ cơ thể chuẩn, chân dài, tôn dáng trang phục. Full body shot, flattering angles.',
        'Màu ảnh trong trẻo, nền trắng hoặc xám nhạt, làm nổi bật bộ đồ. Minimalist background, product focus.'
    ],
    'Sexy / Gợi cảm': [
        'Thần thái quyến rũ, ánh mắt hút hồn, tạo dáng đường cong chữ S. Alluring gaze, S-curve pose, sexy but classy.',
        'Ánh sáng mờ ảo (moody), tôn làn da trắng sứ, môi hở hững hờ. Soft moody lighting, highlighting porcelain skin.',
        'Góc chụp tôn vòng 1 và vòng 3 tinh tế, không phô phang. Flattering angles for curves, elegant sensual.',
        'Tóc ướt (wet look) hoặc tóc bay, tạo cảm giác phóng khoáng, cuốn hút. Windswept hair, attractive vibe.',
        'Chụp cận cảnh thần thái, son đỏ, quyến rũ chết người. Close up beauty, bold makeup, fierce look.'
    ],
    'Sắc nét': [
        'Độ phân giải 8K, siêu nét, thấy rõ chất liệu vải (linen, lụa, ren). Ultra HD, macro details of fabric.',
        'Ánh sáng tương phản cao, màu sắc rực rỡ, bắt mắt. High contrast, vibrant colors, popping visual.',
        'Focus chuẩn vào sản phẩm, xóa phông nhẹ nhàng. Sharp focus on outfit, soft bokeh.',
        'Chất lượng ảnh tạp chí, không nhiễu hạt, da mịn màng. Magazine quality, noise-free, smooth skin retouch.',
        'Góc chụp chi tiết, làm nổi bật phụ kiện và điểm nhấn trang phục. Detailed shot, highlighting accessories.'
    ]
};

// New Presets for Angle Editor
export const EDITOR_SCENE_PRESETS: Option[] = [
    { value: '', label: 'Giữ nguyên nền (Original)' },
    { value: 'Studio phông xám chuyên nghiệp', label: 'Studio (Xám)' },
    { value: 'Studio phông trắng tinh khôi', label: 'Studio (Trắng)' },
    { value: 'Studio phông đen quyền lực', label: 'Studio (Đen)' },
    { value: 'Đường phố đêm lung linh (Bokeh)', label: 'Đường phố (Đêm)' },
    { value: 'Công viên xanh mát có nắng', label: 'Công viên (Ngày)' },
    { value: 'Quán Cafe tối giản (Minimalist)', label: 'Nội thất (Minimalist)' },
    { value: 'Sảnh khách sạn 5 sao', label: 'Sảnh khách sạn' }
];

export const IMAGE_STYLES: Option[] = [
  { value: 'Tự nhiên', label: 'Tự nhiên (Vui tươi)' },
  { value: 'Studio', label: 'Studio (Lookbook)' },
  { value: 'Sắc nét', label: 'Sắc nét (Chi tiết)' },
  { value: 'Sexy / Gợi cảm', label: 'Sexy (Quyến rũ)' },
];

export const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '9:16', label: '9:16 (Story/Tiktok)' },
  { value: '16:9', label: '16:9 (Youtube/Web)' },
  { value: '1:1', label: '1:1 (Facebook/Insta)' },
];

// NEW CONSTANTS FOR BANANA API
export const BANANA_MODELS: Option[] = [
    { value: 'GEM_PIX', label: 'Banana (Thường - GEM_PIX)' },
    { value: 'GEM_PIX_2', label: 'Banana Pro (Nâng cao - GEM_PIX_2)' },
    { value: 'IMAGEN_3_5', label: 'ImageFX 4 (Mới nhất - IMAGEN_3_5)' },
    { value: 'WHISK', label: 'Whisk (GemPixx Wishk)' },
];

export const QUALITY_LEVELS: Option[] = [
    { value: 'Standard', label: 'Standard (Tốc độ cao)' },
    { value: 'High', label: 'High Quality (Chi tiết tốt)' },
    { value: 'Ultra', label: 'Ultra (Sắc nét 4K/8K)' },
];

// VIDEO STUDIO CONSTANTS
// Updated for flexibility as requested
export const VIDEO_MODEL_OPTIONS: { value: VideoModelOption; label: string; desc: string }[] = [
    { value: 'standard', label: 'Veo 3.1 Ultra (Standard)', desc: 'Tốc độ cao, ưu tiên chất lượng tốt' },
    { value: 'relaxed', label: 'Veo 3.1 Relaxed (Saver)', desc: 'Tiết kiệm, thời gian chờ lâu hơn' },
];

export const VIDEO_ASPECT_RATIOS: { value: VideoAspectRatio; label: string; icon: string }[] = [
    { value: '16:9', label: '16:9 (Ngang)', icon: 'Monitor' },
    { value: '9:16', label: '9:16 (Dọc)', icon: 'Smartphone' },
];

// Poses for infants
export const INFANT_SHOT_INSTRUCTIONS: string[] = [
  'Góc chụp từ trên cao xuống, bé đang nằm ngửa trên một tấm thảm mềm, mỉm cười tự nhiên, tay chân khua khoắng nhẹ nhàng.',
  'Bé đang nằm sấp, ngẩng cao đầu tò mò nhìn vào ống kính, phô bày chi tiết trang phục ở phần lưng.',
  'Bé đang ngồi (có thể cần hỗ trợ), hai tay nghịch một món đồ chơi nhỏ, ánh mắt tập trung, trang phục được thể hiện rõ ở tư thế ngồi.',
  'Cận cảnh bàn chân hoặc bàn tay nhỏ xinh của bé đang nắm lấy một ngón tay người lớn, tập trung vào chi tiết nhỏ của trang phục như tất hoặc gấu tay áo.',
  'Bé đang được bế trên tay bố/mẹ (chỉ thấy một phần tay của người lớn), bé nhìn ra ngoài với vẻ mặt ngây thơ, khoe trọn bộ trang phục.',
  'Góc chụp ngang tầm mắt khi bé đang bò trên sàn, bắt lại khoảnh khắc chuyển động đáng yêu.',
];

// Poses for the elderly
export const ELDERLY_SHOT_INSTRUCTIONS: string[] = [
    'Chân dung cận cảnh hiền hậu, mỉm cười nhẹ nhàng, ánh sáng mềm mại tôn lên vẻ đẹp lão niên.',
    'Đang ngồi đọc sách hoặc uống trà, phong thái thư thái, an nhiên.',
    'Đứng thẳng, hai tay chắp sau lưng hoặc cầm gậy (nếu có), nhìn xa xăm, vẻ minh mẫn.',
    'Đang tưới cây hoặc chăm sóc hoa, gần gũi với thiên nhiên.',
    'Chụp cùng con cháu (nếu có mẫu phụ), thể hiện tình cảm gia đình ấm áp.',
    'Góc chụp ngang tầm mắt, bắt trọn khoảnh khắc cười tươi, phúc hậu.'
];

// --- Fashion Shots ---
export const DEFAULT_FASHION_SHOTS: string[] = [
    'Chụp toàn thân (Full Body), bước đi tự tin về phía camera.',
    'Góc 3/4, nhìn qua vai, khoe chi tiết lưng áo.',
    'Cận cảnh chân dung (Portrait), cười nhẹ, nhìn thẳng ống kính.',
    'Góc nghiêng thần thánh (Side Profile), tâm trạng suy tư.',
    'Góc thấp (Low Angle), tạo dáng quyền lực, tay chống hông.',
    'Ngồi thư giãn, chân bắt chéo, phong cách sang trọng.',
    'Cận cảnh phụ kiện (giày, túi, trang sức).',
    'Chụp chuyển động (Motion Blur), tóc bay, năng động.',
    'Quay lưng bước đi, tạo cảm giác bí ẩn.',
    'Góc rộng (Wide Shot), lấy cả bối cảnh môi trường.'
];

export const GROUP_FASHION_SHOTS: string[] = [
    'Nhóm đang đi bộ cùng nhau, cười nói tự nhiên.',
    'Đứng theo đội hình, tạo dáng quyền lực (Power Pose).',
    'Tương tác vui vẻ (chỉnh tóc, trò chuyện) giữa các thành viên.',
    'Một người ngồi, những người khác đứng xung quanh.',
    'Khoác tay hoặc bá vai nhau, thể hiện sự thân thiết.'
];

// --- Banner Studio Constants ---
export const VIETNAMESE_FONTS: string[] = [
    'Roboto', 'Open Sans', 'Montserrat', 'Playfair Display', 'Merriweather', 
    'Nunito', 'Raleway', 'Lora', 'Anton', 'Josefin Sans', 'Dancing Script', 'Pacifico'
];

export const LOGO_POSITIONS: Option[] = [
    { value: 'top_left', label: 'Góc Trái Trên' },
    { value: 'top_center', label: 'Giữa Trên' },
    { value: 'top_right', label: 'Góc Phải Trên' },
    { value: 'center', label: 'Chính Giữa' },
    { value: 'bottom_left', label: 'Góc Trái Dưới' },
    { value: 'bottom_center', label: 'Giữa Dưới' },
    { value: 'bottom_right', label: 'Góc Phải Dưới' }
];

export const EFFECT_CATEGORIES: string[] = ['All', 'Metal', 'Neon', 'Nature', 'Liquid', 'Fabric', 'Abstract'];

export const TEXT_EFFECTS: TextEffect[] = [
    { id: 'none', name: 'None', category: 'All', description: 'Clean flat text', previewColor: '#ffffff' },
    { id: 'gold_foil', name: 'Gold Foil', category: 'Metal', description: 'Luxurious gold foil texture, metallic reflection', previewColor: '#FFD700', cssStyle: { background: 'linear-gradient(45deg, #FFD700, #FDB931)' } },
    { id: 'neon_blue', name: 'Neon Blue', category: 'Neon', description: 'Bright blue neon sign, glowing, dark background', previewColor: '#00FFFF', cssStyle: { textShadow: '0 0 5px #00FFFF, 0 0 10px #00FFFF' } },
    { id: 'liquid_chrome', name: 'Liquid Chrome', category: 'Liquid', description: 'Fluid silver metal, distorted reflections, glossy', previewColor: '#C0C0C0', cssStyle: { background: 'linear-gradient(to bottom, #E0E0E0, #FFFFFF)' } },
    { id: 'grass', name: 'Green Grass', category: 'Nature', description: 'Letters made of lush green grass, nature style', previewColor: '#228B22' },
    { id: 'fire', name: 'Fire / Magma', category: 'Nature', description: 'Burning letters, fire and lava texture', previewColor: '#FF4500' },
    { id: 'cloud', name: 'Cloud / Smoke', category: 'Nature', description: 'Soft white cloud formation letters', previewColor: '#F0F8FF' },
    { id: 'denim', name: 'Denim Stitch', category: 'Fabric', description: 'Blue jeans denim fabric with stitching', previewColor: '#4682B4' },
    { id: 'balloon', name: 'Balloon 3D', category: 'Abstract', description: 'Inflated glossy 3D balloon letters', previewColor: '#FF69B4' },
    { id: 'cyberpunk', name: 'Cyberpunk', category: 'Abstract', description: 'Glitchy digital futuristic tech style', previewColor: '#FF00FF' },
    { id: 'vintage_press', name: 'Vintage Press', category: 'Abstract', description: 'Worn letterpress texture, ink bleed, retro', previewColor: '#8B4513' },
    { id: 'marble', name: 'Marble Stone', category: 'Nature', description: 'Elegant white marble with grey veins', previewColor: '#F5F5F5' },
    { id: 'glass', name: 'Frosted Glass', category: 'Abstract', description: 'Translucent frosted glass effect', previewColor: '#ADD8E6' }
];
