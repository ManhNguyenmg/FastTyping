import type { Locale } from "./locale";

const SITE_URL = "https://fasttyping.com";

export const i18nMeta: Record<
  Locale,
  {
    typing: { title: string; description: string };
    leaderboard: { title: string; description: string };
    multiplayer: { title: string; description: string };
    home: { title: string; description: string };
  }
> = {
  en: {
    typing: {
      title: "Typing Speed Test – Free Online WPM Test in 60 Seconds",
      description: "Test your typing speed with a free 60-second WPM test. Measure accuracy, track progress, and see how you rank against 10,000+ typists worldwide.",
    },
    leaderboard: {
      title: "Typing Speed Leaderboard – Top WPM Rankings",
      description: "See who types the fastest. Global leaderboard ranked by best WPM score on FastTyping.",
    },
    multiplayer: {
      title: "Multiplayer Typing Race – Compete in Real-Time",
      description: "Race against friends in real-time typing battles. Create a room and find out who types the fastest.",
    },
    home: {
      title: "Typing Speed Test Online Free – Check Your WPM | FastTyping",
      description: "Take a free typing speed test and measure your WPM in 60 seconds. Track accuracy, compete on leaderboards, and improve. Start now!",
    },
  },
  vi: {
    typing: {
      title: "Kiểm Tra Tốc Độ Đánh Máy Online Miễn Phí – FastTyping",
      description: "Kiểm tra tốc độ gõ phím của bạn miễn phí trong 60 giây. Đo WPM, độ chính xác và theo dõi tiến trình luyện tập đánh máy.",
    },
    leaderboard: {
      title: "Bảng Xếp Hạng Tốc Độ Gõ Phím – Top WPM",
      description: "Xem ai gõ phím nhanh nhất. Bảng xếp hạng toàn cầu theo điểm WPM cao nhất trên FastTyping.",
    },
    multiplayer: {
      title: "Đua Gõ Phím Multiplayer – Thi Đấu Trực Tuyến",
      description: "Đua gõ phím với bạn bè trong thời gian thực. Tạo phòng và xem ai gõ nhanh nhất.",
    },
    home: {
      title: "Kiểm Tra Tốc Độ Đánh Máy Online Miễn Phí | FastTyping",
      description: "Kiểm tra tốc độ gõ phím miễn phí trong 60 giây. Đo WPM, theo dõi tiến trình, thi đấu trên bảng xếp hạng.",
    },
  },
  ko: {
    typing: {
      title: "타자 속도 테스트 – 무료 온라인 WPM 측정 | FastTyping",
      description: "60초 무료 타자 속도 테스트로 WPM을 측정하세요. 정확도를 추적하고 전 세계 타이피스트와 순위를 비교하세요.",
    },
    leaderboard: {
      title: "타자 속도 리더보드 – 최고 WPM 순위",
      description: "가장 빠르게 타자를 치는 사람을 확인하세요. FastTyping 글로벌 리더보드에서 최고 WPM 점수를 확인하세요.",
    },
    multiplayer: {
      title: "멀티플레이어 타자 레이스 – 실시간 대결",
      description: "실시간 타자 대결에서 친구와 경쟁하세요. 방을 만들고 누가 가장 빠른지 확인하세요.",
    },
    home: {
      title: "무료 온라인 타자 속도 테스트 – WPM 측정 | FastTyping",
      description: "60초 무료 타자 속도 테스트. WPM 측정, 정확도 추적, 리더보드 경쟁. 지금 시작하세요!",
    },
  },
  fr: {
    typing: {
      title: "Test de Vitesse de Frappe Gratuit – Mesurez votre WPM | FastTyping",
      description: "Testez votre vitesse de frappe gratuitement en 60 secondes. Mesurez votre WPM, suivez votre précision et comparez-vous à des milliers de dactylographes.",
    },
    leaderboard: {
      title: "Classement de Vitesse de Frappe – Top WPM",
      description: "Découvrez qui tape le plus vite. Classement mondial par score WPM sur FastTyping.",
    },
    multiplayer: {
      title: "Course de Frappe Multijoueur – Défi en Temps Réel",
      description: "Défiez vos amis en temps réel. Créez une salle et découvrez qui tape le plus vite.",
    },
    home: {
      title: "Test de Vitesse de Frappe Gratuit en Ligne | FastTyping",
      description: "Test de frappe gratuit en 60 secondes. Mesurez votre WPM, suivez vos progrès, grimpez dans le classement.",
    },
  },
  de: {
    typing: {
      title: "Tippgeschwindigkeitstest Kostenlos – WPM Messen | FastTyping",
      description: "Teste deine Tippgeschwindigkeit kostenlos in 60 Sekunden. Miss dein WPM, verfolge deine Genauigkeit und vergleiche dich mit tausenden Tippern weltweit.",
    },
    leaderboard: {
      title: "Tipp-Geschwindigkeits-Rangliste – Top WPM",
      description: "Sieh, wer am schnellsten tippt. Weltweite Rangliste nach bestem WPM-Score auf FastTyping.",
    },
    multiplayer: {
      title: "Multiplayer Tipprennen – Echtzeit-Wettbewerb",
      description: "Tritt deinen Freunden in Echtzeit an. Erstelle einen Raum und finde heraus, wer am schnellsten tippt.",
    },
    home: {
      title: "Kostenloser Online Tippgeschwindigkeitstest | FastTyping",
      description: "Kostenloser Tipptest in 60 Sekunden. WPM messen, Fortschritt verfolgen, Rangliste erklimmen.",
    },
  },
  es: {
    typing: {
      title: "Prueba de Velocidad de Escritura Gratis – Test WPM | FastTyping",
      description: "Prueba tu velocidad de escritura gratis en 60 segundos. Mide tu WPM, rastrea la precisión y compárate con miles de mecanógrafos en todo el mundo.",
    },
    leaderboard: {
      title: "Clasificación de Velocidad de Escritura – Top WPM",
      description: "Descubre quién escribe más rápido. Clasificación mundial por mejor WPM en FastTyping.",
    },
    multiplayer: {
      title: "Carrera de Escritura Multijugador – Competencia en Tiempo Real",
      description: "Compite con amigos en tiempo real. Crea una sala y descubre quién escribe más rápido.",
    },
    home: {
      title: "Prueba de Velocidad de Escritura Gratis en Línea | FastTyping",
      description: "Prueba de escritura gratis en 60 segundos. Mide tu WPM, sigue tu progreso, sube en el ranking.",
    },
  },
  ja: {
    typing: {
      title: "タイピング速度テスト 無料 – WPM測定 | FastTyping",
      description: "60秒間の無料タイピング速度テストでWPMを測定しましょう。正確性を追跡し、世界中のタイピストと比較できます。",
    },
    leaderboard: {
      title: "タイピング速度ランキング – トップWPM",
      description: "誰が最も速くタイピングするかを確認。FastTypingのグローバルWPMランキングを見てみましょう。",
    },
    multiplayer: {
      title: "マルチプレイヤータイピングレース – リアルタイム対決",
      description: "リアルタイムで友達と競い合おう。ルームを作って誰が一番速いか確認しよう。",
    },
    home: {
      title: "無料オンラインタイピング速度テスト | FastTyping",
      description: "60秒の無料タイピングテスト。WPM測定、正確性追跡、ランキング競争。今すぐ始めよう！",
    },
  },
  zh: {
    typing: {
      title: "打字速度测试免费 – 在线WPM测量 | FastTyping",
      description: "免费60秒打字速度测试，测量您的WPM。追踪准确率，与全球数千名打字员比较您的成绩。",
    },
    leaderboard: {
      title: "打字速度排行榜 – 最高WPM排名",
      description: "查看谁打字最快。FastTyping全球最高WPM分数排行榜。",
    },
    multiplayer: {
      title: "多人打字竞赛 – 实时对战",
      description: "与朋友实时竞争。创建房间，看看谁打字最快。",
    },
    home: {
      title: "免费在线打字速度测试 | FastTyping",
      description: "60秒免费打字测试。测量WPM，追踪进步，争夺排行榜。立即开始！",
    },
  },
};

/**
 * Generate hreflang alternates for a given path (without locale prefix).
 * All 8 TIER-1 locales included.
 */
export function getAlternates(pathWithoutLocale: string) {
  const base = "https://fasttyping.com";
  return {
    canonical: `${base}/en${pathWithoutLocale}`,
    languages: {
      en: `${base}/en${pathWithoutLocale}`,
      vi: `${base}/vi${pathWithoutLocale}`,
      ko: `${base}/ko${pathWithoutLocale}`,
      fr: `${base}/fr${pathWithoutLocale}`,
      de: `${base}/de${pathWithoutLocale}`,
      es: `${base}/es${pathWithoutLocale}`,
      ja: `${base}/ja${pathWithoutLocale}`,
      "zh-Hans": `${base}/zh${pathWithoutLocale}`,
      "x-default": `${base}/en${pathWithoutLocale}`,
    },
  };
}
