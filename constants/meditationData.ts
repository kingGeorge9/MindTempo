export interface MeditationType {
    id: number;
    title: string;
    image: string;
    audio: string;
}

export const MEDITATION_DATA: MeditationType[] = [
    {
        id: 1,
        title: "Morning Scan",
        image: "trees.webp",
        audio: "morningScan.mp3",
    },
    {
        id: 2,
        title: "Inner Energy",
        image: "river.webp",
        audio: "river.mp3",
    },
    {
        id: 3,
        title: "Voice of your body",
        image: "yosemite-stars.webp",
        audio: "BodySound.mp3",
    },
    {
        id: 4,
        title: "Focused Mind",
        image: "beach.webp",
        audio: "beach.mp3",
    },


        {
        id: 5,
        title: "Tranquil",
        image: "meditate-under-tree.webp",
        audio: "meditate-under-tree.mp3",
    },
    {
        id: 6,
        title: "Loving Kindness",
        image: "waterfall.webp",
        audio: "Loving-Kindness.mp3",
    },
        {
        id: 7,
        title: "Heal",
        image: "mountain-meditate-2.webp",
        audio: "Meditation-for-Working.mp3",
    },
];

export const AUDIO_FILES: { [key: string]: any } = {
    "morningScan.mp3": require("@/assets/audio/morningScan.mp3"),
    "river.mp3": require("@/assets/audio/river.mp3"),
    "meditate-under-tree.mp3": require("@/assets/audio/meditate-under-tree.mp3"),
    "beach.mp3": require("@/assets/audio/beach.mp3"),
    "BodySound.mp3": require("@/assets/audio/BodySound.mp3"),
    "Loving-Kindness.mp3": require("@/assets/audio/Loving-Kindness.mp3"),
    "Meditation-for-Working.mp3": require("@/assets/audio/Meditation-for-Working.mp3"),
};