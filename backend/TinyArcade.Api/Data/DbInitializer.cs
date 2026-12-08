using System.Text.Json;
using TinyArcade.Api.Entities;

namespace TinyArcade.Api.Data;

public static class DbInitializer
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public static void Seed(AppDbContext context)
    {
        context.Database.EnsureCreated();

        var xoaiStarterAvatars = new[] { "🥭", "🧚‍♀️", "🐰", "🦄", "🐱", "🎀" };
        var defaultUnlocked = JsonSerializer.Serialize(xoaiStarterAvatars);
        var primaryId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var legacyBoyId = Guid.Parse("22222222-2222-2222-2222-222222222222");

        if (!context.KidProfiles.Any())
        {
            context.KidProfiles.Add(
                new KidProfile
                {
                    Id = primaryId,
                    DisplayName = "Bé Xoài",
                    AvatarEmoji = "🥭",
                    AgeGroup = 1,
                    TotalStars = 80,
                    UnlockedAvatarsJson = defaultUnlocked,
                    CreatedAt = DateTime.UtcNow
                }
            );
        }
        else
        {
            // Migrate legacy default seed ("Bé Bông" / "Bé Bin") to "Bé Xoài"
            var primary = context.KidProfiles.FirstOrDefault(p => p.Id == primaryId);
            if (primary is not null && primary.DisplayName == "Bé Bông")
            {
                primary.DisplayName = "Bé Xoài";
                primary.AvatarEmoji = "🥭";
                primary.TotalStars = Math.Max(primary.TotalStars, 80);

                List<string> existingUnlocked;
                try
                {
                    existingUnlocked = JsonSerializer.Deserialize<List<string>>(primary.UnlockedAvatarsJson) ?? new();
                }
                catch
                {
                    existingUnlocked = new();
                }

                foreach (var em in xoaiStarterAvatars)
                {
                    if (!existingUnlocked.Contains(em))
                        existingUnlocked.Add(em);
                }

                primary.UnlockedAvatarsJson = JsonSerializer.Serialize(existingUnlocked);
            }

            var legacyBoy = context.KidProfiles.FirstOrDefault(p => p.Id == legacyBoyId && p.DisplayName == "Bé Bin");
            if (legacyBoy is not null)
            {
                context.KidProfiles.Remove(legacyBoy);
            }
        }

        if (!context.WheelConfigs.Any())
        {
            var rewardSegments = new[]
            {
                new { id = "r1", label = "Ăn kem mát lạnh", color = "#FF6B6B", emoji = "🍦", weight = 1, starReward = 0 },
                new { id = "r2", label = "Xem hoạt hình 15p", color = "#4ECDC4", emoji = "📺", weight = 1, starReward = 0 },
                new { id = "r3", label = "+30 Sao Vàng", color = "#FFD93D", emoji = "⭐", weight = 1, starReward = 30 },
                new { id = "r4", label = "Đi công viên chơi", color = "#6BCB77", emoji = "🎡", weight = 1, starReward = 0 },
                new { id = "r5", label = "Thêm 1 lượt quay", color = "#A66CFF", emoji = "🔄", weight = 1, starReward = 0 },
                new { id = "r6", label = "Chọn món ăn tối", color = "#FF9F43", emoji = "🍕", weight = 1, starReward = 0 },
                new { id = "r7", label = "+20 Sao Lấp Lánh", color = "#4D96FF", emoji = "🌟", weight = 1, starReward = 20 },
                new { id = "r8", label = "Nghe kể chuyện", color = "#FF78C4", emoji = "📖", weight = 1, starReward = 0 }
            };

            var choreSegments = new[]
            {
                new { id = "c1", label = "Dọn góc đồ chơi", color = "#FF9F43", emoji = "🧸", weight = 1, starReward = 10 },
                new { id = "c2", label = "Tưới cây xanh", color = "#6BCB77", emoji = "🌱", weight = 1, starReward = 10 },
                new { id = "c3", label = "Xếp gọn sách vở", color = "#4D96FF", emoji = "📚", weight = 1, starReward = 10 },
                new { id = "c4", label = "Thưởng nóng +15 Sao", color = "#FFD93D", emoji = "⭐", weight = 1, starReward = 15 },
                new { id = "c5", label = "Lau sạch bàn ăn", color = "#4ECDC4", emoji = "🧽", weight = 1, starReward = 10 },
                new { id = "c6", label = "Gấp quần áo nhỏ", color = "#A66CFF", emoji = "👕", weight = 1, starReward = 10 }
            };

            var challengeSegments = new[]
            {
                new { id = "t1", label = "Nhảy lò cò 10 cái", color = "#FF6B6B", emoji = "🦘", weight = 1, starReward = 15 },
                new { id = "t2", label = "Hát 1 bài thật to", color = "#A66CFF", emoji = "🎤", weight = 1, starReward = 15 },
                new { id = "t3", label = "Đọc 1 câu đố vui", color = "#4D96FF", emoji = "🤔", weight = 1, starReward = 15 },
                new { id = "t4", label = "+25 Sao Siêu Nhân", color = "#FFD93D", emoji = "⭐", weight = 1, starReward = 25 },
                new { id = "t5", label = "Vẽ 1 con vật cute", color = "#6BCB77", emoji = "🎨", weight = 1, starReward = 15 },
                new { id = "t6", label = "Kể 1 chuyện cười", color = "#FF9F43", emoji = "😂", weight = 1, starReward = 15 }
            };

            context.WheelConfigs.AddRange(
                new WheelConfig
                {
                    Id = Guid.Parse("aaaa1111-1111-1111-1111-111111111111"),
                    Title = "Vòng Quay Phần Thưởng",
                    SegmentsJson = JsonSerializer.Serialize(rewardSegments, JsonOpts),
                    IsDefault = true
                },
                new WheelConfig
                {
                    Id = Guid.Parse("bbbb2222-2222-2222-2222-222222222222"),
                    Title = "Vòng Quay Việc Nhà Vui",
                    SegmentsJson = JsonSerializer.Serialize(choreSegments, JsonOpts),
                    IsDefault = false
                },
                new WheelConfig
                {
                    Id = Guid.Parse("cccc3333-3333-3333-3333-333333333333"),
                    Title = "Vòng Quay Thử Thách",
                    SegmentsJson = JsonSerializer.Serialize(challengeSegments, JsonOpts),
                    IsDefault = false
                }
            );
        }

        if (!context.QuizQuestions.Any())
        {
            var questions = new List<QuizQuestion>
            {
                // ================= NHÓM 1: 6-7 TUỔI (16 CÂU) =================
                // Động vật
                MakeQ(1, "Động vật", "Con vật nào có cái cổ dài nhất trên cạn?", "🦒", new[] { "Hươu cao cổ", "Con voi", "Ngựa vằn", "Con thỏ" }, 0),
                MakeQ(1, "Động vật", "Chú gấu trúc đáng yêu thích ăn nhất món gì?", "🐼", new[] { "Cà rốt", "Lá tre, trúc", "Cá rán", "Kem dâu" }, 1),
                MakeQ(1, "Động vật", "Con vật nào biết kêu 'Ò ó o' gọi mọi người thức dậy mỗi sáng?", "🐓", new[] { "Con vịt", "Gà trống", "Con mèo", "Chim sẻ" }, 1),
                MakeQ(1, "Động vật", "Con vật nào có chiếc vòi rất dài dùng để uống nước?", "🐘", new[] { "Sư tử", "Con voi", "Con gấu", "Cá heo" }, 1),

                // Vũ trụ
                MakeQ(1, "Vũ trụ", "Ban ngày trên bầu trời có gì chiếu sáng và sưởi ấm cho Trái Đất?", "☀️", new[] { "Mặt Trăng", "Mặt Trời", "Sao băng", "Đám mây" }, 1),
                MakeQ(1, "Vũ trụ", "Chúng ta đang sinh sống trên hành tinh nào?", "🌍", new[] { "Sao Hỏa", "Trái Đất", "Mặt Trăng", "Sao Kim" }, 1),
                MakeQ(1, "Vũ trụ", "Vào đêm rằm Trung thu, Mặt Trăng có hình dạng gì?", "🌕", new[] { "Hình vuông", "Hình tam giác", "Hình tròn", "Hình ngôi sao" }, 2),
                MakeQ(1, "Vũ trụ", "Phương tiện nào đưa phi hành gia bay lên vũ trụ?", "🚀", new[] { "Tàu hỏa", "Xe đạp", "Tên lửa vũ trụ", "Thuyền buồm" }, 2),

                // Đố vui dân gian
                MakeQ(1, "Đố vui dân gian", "Con gì ăn cỏ, đầu có hai sừng, kêu 'Mò... ò' và cho ta sữa ngọt?", "🐄", new[] { "Con bò sữa", "Con gà", "Con chó", "Con cá" }, 0),
                MakeQ(1, "Đố vui dân gian", "Quả gì vỏ xanh, ruột đỏ, hạt đen, ăn vào mùa hè rất mát?", "🍉", new[] { "Quả chuối", "Quả dưa hấu", "Quả cam", "Quả xoài" }, 1),
                MakeQ(1, "Đố vui dân gian", "Cái gì có kim mà chẳng biết may, tích tắc suốt ngày báo giờ cho bé?", "⏰", new[] { "Cái kéo", "Đồng hồ", "Cây bút", "Quyển vở" }, 1),
                MakeQ(1, "Đố vui dân gian", "Con gì hai mắt tròn xoe, thích bắt chuột và kêu 'Meo meo'?", "🐱", new[] { "Con chó", "Con mèo", "Con chuột", "Con thỏ" }, 1),

                // Khoa học vui
                MakeQ(1, "Khoa học vui", "Khi trộn màu Đỏ và màu Vàng với nhau, ta được màu gì?", "🎨", new[] { "Màu xanh lá", "Màu cam", "Màu tím", "Màu đen" }, 1),
                MakeQ(1, "Khoa học vui", "Cầu vồng sau cơn mưa có bao nhiêu màu sắc chính?", "🌈", new[] { "3 màu", "5 màu", "7 màu", "10 màu" }, 2),
                MakeQ(1, "Khoa học vui", "Cây xanh cần gì để lớn lên khỏe mạnh?", "🌱", new[] { "Nước và ánh sáng", "Bánh kẹo", "Đồ chơi", "Nước ngọt" }, 0),
                MakeQ(1, "Khoa học vui", "Nước khi cho vào ngăn đá tủ lạnh sẽ biến thành gì?", "🧊", new[] { "Hơi nước", "Nước đá (băng)", "Cát", "Bọt biển" }, 1),

                // ================= NHÓM 2: 8-10 TUỔI (16 CÂU) =================
                // Động vật
                MakeQ(2, "Động vật", "Loài động vật nào lớn nhất từng sống trên Trái Đất?", "🐋", new[] { "Voi châu Phi", "Cá voi xanh", "Khủng long bạo chúa", "Cá mập trắng" }, 1),
                MakeQ(2, "Động vật", "Loài chim nào có thể bay lùi về phía sau?", "🐦", new[] { "Đại bàng", "Chim ruồi", "Chim cánh cụt", "Đà điểu" }, 1),
                MakeQ(2, "Động vật", "Bạch tuộc có bao nhiêu trái tim?", "🐙", new[] { "1 trái tim", "2 trái tim", "3 trái tim", "4 trái tim" }, 2),
                MakeQ(2, "Động vật", "Loài vật nào trên cạn chạy nhanh nhất thế giới?", "🐆", new[] { "Báo săn (Cheetah)", "Sư tử", "Ngựa đua", "Linh dương" }, 0),

                // Vũ trụ
                MakeQ(2, "Vũ trụ", "Hành tinh nào được mệnh danh là 'Hành tinh Đỏ'?", "🪐", new[] { "Sao Thủy", "Sao Kim", "Sao Hỏa", "Sao Mộc" }, 2),
                MakeQ(2, "Vũ trụ", "Hành tinh nào lớn nhất trong Hệ Mặt Trời của chúng ta?", "🌌", new[] { "Sao Thổ", "Sao Mộc", "Trái Đất", "Sao Hải Vương" }, 1),
                MakeQ(2, "Vũ trụ", "Hành tinh nào nổi tiếng với hệ thống vành đai rực rỡ bao quanh?", "🪐", new[] { "Sao Thổ", "Sao Hỏa", "Sao Thủy", "Sao Kim" }, 0),
                MakeQ(2, "Vũ trụ", "Trái Đất quay trọn một vòng quanh Mặt Trời mất khoảng bao lâu?", "🌍", new[] { "24 giờ", "30 ngày", "365 ngày (1 năm)", "10 năm" }, 2),

                // Đố vui dân gian
                MakeQ(2, "Đố vui dân gian", "Cái gì càng lau lại càng ướt?", "🧺", new[] { "Cái chổi", "Khăn lau", "Tờ giấy", "Cái gương" }, 1),
                MakeQ(2, "Đố vui dân gian", "Con gì đập thì sống, không đập thì chết?", "❤️", new[] { "Con muỗi", "Trái tim", "Con cá", "Con dế" }, 1),
                MakeQ(2, "Đố vui dân gian", "Bánh gì hình vuông tượng trưng cho Đất trong ngày Tết Việt Nam?", "🟩", new[] { "Bánh giầy", "Bánh chưng", "Bánh trung thu", "Bánh mì" }, 1),
                MakeQ(2, "Đố vui dân gian", "Cây gì không có lá, không có hoa, sáng tỏa nắng chiều về lại tắt?", "💡", new[] { "Cây nến / Đèn", "Cây tre", "Cây bàng", "Cây dừa" }, 0),

                // Khoa học vui
                MakeQ(2, "Khoa học vui", "Cây xanh thải ra loại khí nào rất cần thiết để con người hít thở?", "🍃", new[] { "Khí Oxy (O2)", "Khí Carbonic (CO2)", "Khí Heli", "Khí Nitơ" }, 0),
                MakeQ(2, "Khoa học vui", "Bộ phận nào trên cơ thể người giúp bơm máu đi khắp cơ thể?", "🫀", new[] { "Dạ dày", "Lá phổi", "Trái tim", "Bộ não" }, 2),
                MakeQ(2, "Khoa học vui", "Âm thanh truyền đi nhanh nhất trong môi trường nào sau đây?", "🔊", new[] { "Không khí", "Nước", "Chất rắn (như sắt, gỗ)", "Chân không" }, 2),
                MakeQ(2, "Khoa học vui", "Khi trộn màu Xanh dương và màu Vàng, ta thu được màu gì?", "🧪", new[] { "Màu tím", "Màu cam", "Màu xanh lá cây", "Màu nâu" }, 2)
            };

            context.QuizQuestions.AddRange(questions);
        }

        if (!context.QuizQuestions.Any(q => q.Category == "Cổ tích & Trái cây"))
        {
            var extraQuestions = new List<QuizQuestion>
            {
                MakeQ(1, "Cổ tích & Trái cây", "Quả gì chín vàng ươm, thơm lừng ngọt lịm và trùng tên với Bé Xoài đáng yêu?", "🥭", new[] { "Quả xoài", "Quả ổi", "Quả chanh", "Quả mận" }, 0),
                MakeQ(1, "Cổ tích & Trái cây", "Nàng công chúa nào đánh rơi chiếc giày thủy tinh trong đêm dạ hội?", "👠", new[] { "Nàng Bạch Tuyết", "Cô bé Lọ Lem", "Nàng Tiên Cá", "Công chúa Tóc Mây" }, 1),
                MakeQ(1, "Cổ tích & Trái cây", "Nàng Bạch Tuyết sống cùng bao nhiêu chú lùn tốt bụng trong rừng?", "🍎", new[] { "3 chú lùn", "5 chú lùn", "7 chú lùn", "9 chú lùn" }, 2),
                MakeQ(1, "Cổ tích & Trái cây", "Loại quả nào màu đỏ xinh xắn, bên ngoài có nhiều chấm nhỏ và rất hợp làm bánh kem?", "🍓", new[] { "Dâu tây", "Quả chuối", "Quả dừa", "Quả bưởi" }, 0),
                MakeQ(2, "Cổ tích & Trái cây", "Trong truyện cổ tích Việt Nam, cô Tấm hiền lành bước ra thơm ngát từ quả gì?", "🟡", new[] { "Quả thị", "Quả bưởi", "Quả cam", "Quả khế" }, 0),
                MakeQ(2, "Cổ tích & Trái cây", "Quả xoài chín chứa rất nhiều loại vitamin nào giúp mắt sáng và da khỏe đẹp?", "🥭", new[] { "Vitamin A và C", "Chỉ có muối", "Sắt kim loại", "Đá vôi" }, 0),
                MakeQ(2, "Cổ tích & Trái cây", "Nàng công chúa nào có mái tóc vàng dài diệu kỳ phát sáng khi hát?", "👸", new[] { "Elsa", "Rapunzel (Công chúa Tóc Mây)", "Mulan", "Moana" }, 1),
                MakeQ(2, "Cổ tích & Trái cây", "Một bản nhạc cơ bản có bao nhiêu nốt nhạc chính (Đồ, Rê, Mi...)?", "🎵", new[] { "4 nốt", "5 nốt", "7 nốt", "12 nốt" }, 2)
            };
            context.QuizQuestions.AddRange(extraQuestions);
        }

        context.SaveChanges();
    }

    private static QuizQuestion MakeQ(int ageGroup, string category, string text, string emoji, string[] options, int correctIndex)
    {
        return new QuizQuestion
        {
            AgeGroup = ageGroup,
            Category = category,
            QuestionText = text,
            MediaEmoji = emoji,
            OptionsJson = JsonSerializer.Serialize(options),
            CorrectIndex = correctIndex
        };
    }
}
