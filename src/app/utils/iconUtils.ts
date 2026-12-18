export const getIconByTopic = (name: string): string => {
    const n = name.toLowerCase();

    if (n.includes('english') || n.includes('grammar') || n.includes('vocabulary') || n.includes('literature')) return '📚';
    if (n.includes('python') || n.includes('django')) return '🐍';
    if (n.includes('javascript') || n.includes('react') || n.includes('node') || n.includes('vue')) return '📜';
    if (n.includes('java') && !n.includes('script')) return '☕';
    if (n.includes('math') || n.includes('aptitude') || n.includes('logic') || n.includes('algebra')) return '🧮';
    if (n.includes('science') || n.includes('chemistry') || n.includes('physics') || n.includes('bio')) return '🧪';
    if (n.includes('history') || n.includes('civics') || n.includes('ancient')) return '🕰️';
    if (n.includes('geo') || n.includes('world') || n.includes('map')) return '🌍';
    if (n.includes('sport') || n.includes('cricket') || n.includes('football')) return '🏆';
    if (n.includes('movie') || n.includes('film') || n.includes('cinema')) return '🎬';
    if (n.includes('music') || n.includes('song')) return '🎵';
    if (n.includes('code') || n.includes('program') || n.includes('dev')) return '💻';
    if (n.includes('database') || n.includes('sql') || n.includes('mongo')) return '📊';
    if (n.includes('security') || n.includes('hack') || n.includes('crypto')) return '🛡️';
    if (n.includes('ai') || n.includes('ml') || n.includes('machine learning') || n.includes('intelligence')) return '🤖';

    return '🧩'; // Default
};
