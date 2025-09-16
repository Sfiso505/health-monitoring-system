const { chatWithAssistant } = require('../services/aiService');

// Chat with health assistant
const chatWithAI = async (req, res) => {
    try {
        const { message, context = [] } = req.body;
        const user_id = req.userId;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const response = await chatWithAssistant(message, context);

        res.json({
            message: response,
            context: [...context, { role: 'user', content: message }, { role: 'assistant', content: response }]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Health assessment
const healthAssessment = async (req, res) => {
    try {
        const { symptoms, duration, severity, additional_info } = req.body;
        const user_id = req.userId;

        const assessment = await chatWithAssistant(`
      Health Assessment Request:
      Symptoms: ${symptoms}
      Duration: ${duration}
      Severity: ${severity}/10
      Additional Info: ${additional_info}
      
      Please provide a comprehensive health assessment and recommendations.
    `);

        res.json({
            assessment,
            recommendations: [
                'Monitor symptoms closely',
                'Stay hydrated and rest',
                'Seek professional medical advice for proper diagnosis'
            ],
            emergency: severity >= 8 ? 'Consider seeking immediate medical attention for severe symptoms' : null
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    chatWithAI,
    healthAssessment
};