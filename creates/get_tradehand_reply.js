const { call } = require('../lib/tradehand');

const perform = async (z, bundle) => {
  const { quoteToken } = bundle.inputData;
  const result = await call(z, 'quote_get', { token: quoteToken });
  const { data } = result.structuredContent;
  const reply = (data.businessMessages || []).map((m) => m.body).join('\n\n');
  return { id: quoteToken, quoteToken, replied: reply !== '', reply };
};

module.exports = {
  key: 'get_tradehand_reply',
  noun: 'Reply',
  display: {
    label: 'Get Tradehand reply',
    description: "Reads the Assistant's latest reply to a conversation, if it was not ready yet.",
  },
  operation: {
    inputFields: [
      { key: 'quoteToken', label: 'Quote Token', required: true, helpText: 'The Quote Token from a Message Tradehand step.' },
    ],
    perform,
    sample: { id: 'q_abc123', quoteToken: 'q_abc123', replied: true, reply: 'Happy to help. What needs doing, and where?' },
    outputFields: [
      { key: 'id', label: 'ID' },
      { key: 'quoteToken', label: 'Quote Token' },
      { key: 'replied', label: 'Replied', type: 'boolean' },
      { key: 'reply', label: 'Reply' },
    ],
  },
};
