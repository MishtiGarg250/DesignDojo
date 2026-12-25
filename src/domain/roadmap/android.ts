/**
 * ComposeCamp's Android roadmap, migrated from the original Pixel Perfect site.
 * Item ids are stored in RoadmapProgress and XpEvent rows, so never rename one that has shipped.
 */

export interface RoadmapItem {
  id: string;
  title: string;
  url: string;
}

export interface RoadmapModule {
  id: string;
  title: string;
  items: readonly RoadmapItem[];
}

export const ANDROID_ROADMAP: readonly RoadmapModule[] = [
  {
    id: "environment",
    title: "Setting up the Environment",
    items: [
      { id: "install-android-studio", title: "Install Android Studio", url: "https://developer.android.com/studio" },
      { id: "install-java-jdk", title: "Install Java JDK", url: "https://www.oracle.com/in/java/technologies/downloads/" },
    ],
  },
  {
    id: "kotlin",
    title: "Learning Kotlin language",
    items: [
      { id: "kotlin-online-compiler", title: "Use Online Compiler", url: "https://play.kotlinlang.org/" },
      { id: "kotlin-basics", title: "Variables, Conditionals, Functions & Classes", url: "https://developer.android.com/kotlin/learn" },
      { id: "kotlin-coroutines", title: "Kotlin Coroutines", url: "https://youtu.be/2QInrEaXyMo?feature=shared" },
      { id: "kotlin-for-android", title: "Kotlin for android", url: "https://developer.android.com/kotlin/common-patterns" },
      { id: "kotlin-additional-resources", title: "Additional Resources", url: "https://kotlinlang.org/docs/basic-syntax.html" },
    ],
  },
  {
    id: "youtube-channels",
    title: "Recommended Youtube Channels",
    items: [
      { id: "channel-philipp-lackner", title: "Philipp Lackner", url: "https://www.youtube.com/@PhilippLackner" },
      { id: "channel-stevdza-san", title: "Stevdza-San", url: "https://www.youtube.com/@StevdzaSan" },
    ],
  },
  {
    id: "android-studio",
    title: "Getting Started with Android Studio",
    items: [
      { id: "first-android-app", title: "Getting used to android studio", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-first-app#0" },
      { id: "run-on-emulator", title: "Running App on Emulator", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-emulator" },
      { id: "run-on-device", title: "Running App on your device", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-connect-device" },
    ],
  },
  {
    id: "compose-basics",
    title: "Basics of Jetpack Compose",
    items: [
      { id: "compose-layouts-buttons-images", title: "Learn Vertical Layout, Buttons & Images", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-build-a-dice-roller-app" },
      { id: "compose-state", title: "State in Compose", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-using-state" },
      { id: "compose-tip-calculator", title: "Sample Project: Tip Calculator", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-calculate-tip" },
      { id: "compose-additional-content", title: "Additional Content", url: "https://youtube.com/playlist?list=PLQ_Ai1O7sMV33aJHfqR-vquGZE1OCOS51&feature=shared" },
    ],
  },
  {
    id: "compose-more",
    title: "More on Compose",
    items: [
      { id: "compose-material-theming", title: "Material Theming", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-material-theming" },
      { id: "compose-lazy-column", title: "Intro to lazy Column", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-training-add-scrollable-list" },
      { id: "compose-superheroes", title: "Sample Project: Superheroes App", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-practice-superheroes" },
    ],
  },
  {
    id: "git",
    title: "Git in Android Studio",
    items: [
      { id: "git-in-android-studio", title: "Use git in Android Studio", url: "https://www.youtube.com/watch?v=d0uith-LE3o" },
    ],
  },
  {
    id: "advanced-concepts",
    title: "Important Advanced Concepts",
    items: [
      { id: "viewmodels-configuration-changes", title: "ViewModels & Configuration Changes", url: "https://youtu.be/9sqvBydNJSg?feature=shared" },
      { id: "resources-qualifiers", title: "Resources & Qualifiers", url: "https://youtu.be/vj1ZdUfPlJM?feature=shared" },
      { id: "architecture-patterns", title: "Android Architecture Patterns", url: "https://youtu.be/-QExSMcBvOg?feature=shared" },
      { id: "jetpack-navigation", title: "Jetpack Navigation", url: "https://youtu.be/a3Y2uncgAMM?feature=shared" },
    ],
  },
  {
    id: "data-storage",
    title: "Data Storage and management",
    items: [
      { id: "datastore", title: "DataStore", url: "https://developer.android.com/topic/libraries/architecture/datastore" },
      { id: "room-database", title: "Room Database", url: "https://youtube.com/playlist?list=PLSrm9z4zp4mEPOfZNV9O-crOhoMa0G2-o&feature=shared" },
    ],
  },
  {
    id: "dependencies",
    title: "Important Dependencies",
    items: [
      { id: "retrofit", title: "Retrofit", url: "https://developer.android.com/codelabs/basic-android-kotlin-compose-getting-data-internet#0" },
      { id: "dagger-hilt", title: "Dagger Hilt", url: "https://youtu.be/bbMsuI2p1DQ?feature=shared" },
      { id: "coil", title: "Coil", url: "https://youtu.be/pbcAVtqZ8bg?feature=shared" },
    ],
  },
  {
    id: "firebase-setup",
    title: "Setting Up Firebase",
    items: [
      { id: "connect-firebase", title: "Connecting your App to Firebase", url: "https://firebase.google.com/docs/android/setup" },
    ],
  },
  {
    id: "firebase-services",
    title: "Firebase Services",
    items: [
      { id: "firebase-authentication", title: "Authentication", url: "https://youtu.be/vI3pK4JvZzY?feature=shared" },
      { id: "cloud-firestore", title: "Cloud Firestore", url: "https://youtu.be/MTs0yf8URps?feature=shared" },
      { id: "cloud-messaging", title: "Cloud Messaging", url: "https://youtu.be/bD-SGZT7ruc?feature=shared" },
    ],
  },
  {
    id: "firebase-alternatives",
    title: "Alternatives to Firebase",
    items: [
      { id: "supabase", title: "Supabase", url: "https://youtu.be/OwlTKWGSImU?feature=shared" },
      { id: "appwrite", title: "Appwrite", url: "https://youtu.be/QhcMvcJU9Fo?feature=shared" },
    ],
  },
  {
    id: "practice-projects",
    title: "Practice Projects",
    items: [
      { id: "project-weather", title: "Weather App", url: "https://youtube.com/playlist?list=PLQ_Ai1O7sMV2e_xmAnZpmXWsR1xJMKlNl&feature=shared" },
      { id: "project-ecommerce", title: "E-commerce App", url: "https://youtube.com/playlist?list=PLgpnJydBcnPCHNvEiYHZ4PoIlbyE5i-fH&feature=shared" },
      { id: "project-study", title: "Study App", url: "https://youtube.com/playlist?list=PL1b73-6UjePA9ck6zJjMJoq_8TOxBgdsc&feature=shared" },
    ],
  },
  {
    id: "android-internals",
    title: "Deep Insight to android",
    items: [
      { id: "android-gradle", title: "Android Gradle", url: "https://youtu.be/RCRQlz78wCg?feature=shared" },
      { id: "android-manifest", title: "Android Manifest", url: "https://developer.android.com/guide/topics/manifest/manifest-intro" },
    ],
  },
  {
    id: "additional-resources",
    title: "Additional Resources",
    items: [
      { id: "icon-kitchen", title: "Icon Kitchen", url: "https://icon.kitchen/" },
      { id: "compose-github-repos", title: "Github Repos for Inspiration", url: "https://github.com/androiddevnotes/awesome-jetpack-compose-android-apps" },
    ],
  },
];

export const ANDROID_PACE = [
  {
    period: "Month 1-2",
    title: "Learn Kotlin/Java & Basics of Android",
    points: [
      "Basic programming knowledge (preferably in Java or Kotlin)",
      "Understanding of Object-Oriented Programming (OOP)",
      "Activity and Fragment Lifecycle",
    ],
  },
  {
    period: "Month 3-4",
    title: "Core Android Development",
    points: ["RecyclerView and ListView", "Intent and Navigation", "Networking with Retrofit and Volley"],
  },
  {
    period: "Month 5-6",
    title: "Advanced Android Concepts",
    points: ["Jetpack Components (ViewModel, LiveData, Room)", "Dependency Injection (Dagger, Hilt)"],
  },
  {
    period: "Month 7-8",
    title: "Building & Deploying Apps",
    points: ["Develop 2-3 real-world apps", "Google Play Store Deployment", "Monetization and Ad Integration"],
  },
] as const;

export const ROADMAP_ITEM_IDS: readonly string[] = ANDROID_ROADMAP.flatMap((m) => m.items.map((i) => i.id));

const roadmapItemIdSet: ReadonlySet<string> = new Set(ROADMAP_ITEM_IDS);

export function isRoadmapItemId(id: string): boolean {
  return roadmapItemIdSet.has(id);
}

export type ResourceKind = "Video" | "Playlist" | "Channel" | "Codelab" | "Docs" | "Tool" | "GitHub";

/** Labels a link by where it leads, so learners know what they are about to open. */
export function getResourceKind(url: string): ResourceKind {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");
  if (host === "youtu.be") return "Video";
  if (host === "youtube.com") {
    if (pathname.startsWith("/@")) return "Channel";
    return pathname === "/playlist" ? "Playlist" : "Video";
  }
  if (host === "github.com") return "GitHub";
  if (pathname.startsWith("/codelabs/")) return "Codelab";
  if (["play.kotlinlang.org", "icon.kitchen", "oracle.com"].includes(host) || pathname === "/studio") return "Tool";
  return "Docs";
}
