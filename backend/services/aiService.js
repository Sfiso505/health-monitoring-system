// Mock AI service - we'll integrate real AI later
const generateAIResponse = async (prompt) => {
    // This is a mock response - in production, integrate with:
    // - OpenAI GPT API
    // - Google Dialogflow
    // - or any other AI service

    const mockResponses = [
        "Based on your symptoms, you might be experiencing mild fatigue. Ensure you're hydrated and consider resting. If symptoms persist for more than 48 hours, consult a healthcare professional.",
        "Your symptoms could indicate seasonal allergies. Try over-the-counter antihistamines and avoid known allergens. Monitor your symptoms and seek medical advice if they worsen.",
        "These symptoms may be related to stress or mild dehydration. Drink plenty of water, practice relaxation techniques, and ensure adequate sleep. Contact a doctor if symptoms don't improve.",
        "Your reported symptoms are common with minor viral infections. Get plenty of rest, stay hydrated, and monitor your temperature. Seek medical attention if you develop a high fever or difficulty breathing."
    ];

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return mockResponses[Math.floor(Math.random() * mockResponses.length)];
};

// Chat with health assistant
const chatWithAssistant = async (message, context = []) => {
    const healthResponses = {
        'headache': 'Headaches can have many causes. Ensure you\'re hydrated, rest in a quiet room, and consider over-the-counter pain relief. Seek medical help if severe or persistent.',
        'fever': 'Monitor your temperature regularly. Stay hydrated, rest, and consider fever-reducing medication. Contact a doctor if fever exceeds 39°C or lasts more than 3 days.',
        'cough': 'Stay hydrated and consider cough drops. If cough persists for more than a week or is accompanied by difficulty breathing, seek medical attention.',
        'pain': 'Describe the pain location and type. Rest the affected area and consider pain relief. Seek emergency care for severe, sudden pain.',
        'default': 'I understand you\'re not feeling well. Can you describe your symptoms in more detail? This will help me provide better guidance.'
    };

    const lowerMessage = message.toLowerCase();
    let response = healthResponses.default;

    for (const [keyword, resp] of Object.entries(healthResponses)) {
        if (lowerMessage.includes(keyword) && keyword !== 'default') {
            response = resp;
            break;
        }
    }

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 500));

    return response;
};

module.exports = {
    generateAIResponse,
    chatWithAssistant
};