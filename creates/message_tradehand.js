const { call } = require('../lib/tradehand');

const perform = async (z, bundle) => {
  const { text, quoteToken } = bundle.inputData;
  const result = await call(z, 'message_trader', {
    text,
    ...(quoteToken ? { quoteToken } : {}),
  });
  const { data } = result.structuredContent;
  return {
    id: data.quoteToken,
    quoteToken: data.quoteToken,
    replied: Boolean(data.replied),
    reply: (data.businessMessages || []).map((m) => m.body).join('\n\n'),
  };
};

module.exports = {
  key: 'message_tradehand',
  noun: 'Message',
  display: {
    label: 'Message Tradehand',
    description:
      "Says something to Tradehand's Assistant, the same one as on WhatsApp, and returns its reply.",
  },
  operation: {
    inputFields: [
      {
        key: 'text',
        label: 'Message',
        required: true,
        helpText: 'What to say, for example `I need a boiler service in Leeds`.',
      },
      {
        key: 'quoteToken',
        label: 'Quote Token',
        helpText:
          'To continue a conversation, use the Quote Token from an earlier Message Tradehand step. Leave empty to start a new one.',
      },
    ],
    perform,
    sample: {
      id: 'q_abc123',
      quoteToken: 'q_abc123',
      replied: true,
      reply: 'Happy to help. What needs doing, and where?',
    },
    outputFields: [
      { key: 'id', label: 'ID' },
      { key: 'quoteToken', label: 'Quote Token' },
      { key: 'replied', label: 'Replied', type: 'boolean' },
      { key: 'reply', label: 'Reply' },
    ],
  },
};
