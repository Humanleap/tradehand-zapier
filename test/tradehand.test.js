const zapier = require('zapier-platform-core');
const App = require('../index');
const { call } = require('../lib/tradehand');

const appTester = zapier.createAppTester(App);
// appTester wraps z.errors.Error messages as JSON; unwrap to the server sentence.
const sentence = (promise) =>
  promise.then(
    () => 'no error',
    (e) => JSON.parse(e.message).message,
  );
const search = (key, inputData) =>
  appTester(App.searches[key].operation.perform, { inputData });

// Static samples may only use keys that a live result also has.
const expectSampleKeysLive = (sample, live) =>
  expect(Object.keys(live)).toEqual(expect.arrayContaining(Object.keys(sample)));

describe('Tradehand', () => {
  test('trade_list pages through every trade', async () => {
    const trades = await appTester(App.triggers.trade_list.operation.perform, {});
    expect(trades.length).toBeGreaterThan(20);
    expect(trades).toContainEqual({ id: 'electrician', name: 'Electricians' });
    expectSampleKeysLive(App.triggers.trade_list.operation.sample, trades[0]);
  });

  test('find_trader by postcode', async () => {
    const [first] = await search('find_trader', {
      trade: 'electrician',
      postcode: 'SW1A 1AA',
    });
    expect(first.id).toBe(first.publicReference);
    expectSampleKeysLive(App.searches.find_trader.operation.sample, first);
  });

  test('find_trader with a blank postcode or town', async () => {
    const byTown = await search('find_trader', {
      trade: 'electrician',
      postcode: '',
      location: 'Winchester',
    });
    const byPostcode = await search('find_trader', {
      trade: 'electrician',
      postcode: 'SW1A 1AA',
      location: '',
    });
    expect(byTown.length).toBeGreaterThan(0);
    expect(byPostcode.length).toBeGreaterThan(0);
  });

  test('find_trader by town', async () => {
    const results = await search('find_trader', {
      trade: 'electrician',
      location: 'Winchester',
    });
    expect(results.length).toBeGreaterThan(0);
  });

  test('find_trader says the server sentence for a bad location', async () => {
    expect(
      await sentence(search('find_trader', { trade: 'electrician', location: 'SO23' })),
    ).toContain('Location "SO23" was not recognised as a UK place');
  });

  test('get_trader', async () => {
    const [trader] = await search('get_trader', {
      publicReference: 'bespoke-gas-ltd-so30',
    });
    expect(trader.name).toBe('Bespoke Gas Ltd');
    expectSampleKeysLive(App.searches.get_trader.operation.sample, trader);
  });

  test('unknown reference finds nothing, and the helper carries the server sentence', async () => {
    expect(await search('get_trader', { publicReference: 'nope-nope' })).toEqual([]);
    expect(
      await search('get_trader_services', { publicReference: 'nope-nope' }),
    ).toEqual([]);
    expect(
      await sentence(
        appTester((z) => call(z, 'get_trader', { publicReference: 'nope-nope' }), {}),
      ),
    ).toBe('That listing is not on the public directory');
  });

  test('get_trader_services', async () => {
    const [result] = await search('get_trader_services', {
      publicReference: 'bespoke-gas-ltd-so30',
    });
    expect(result.services.length).toBeGreaterThan(0);
    expect(result.services[0]).toHaveProperty('name');
    expectSampleKeysLive(App.searches.get_trader_services.operation.sample, result);
  });

  test('message_tradehand returns the reply and token (mocked, no live message)', async () => {
    const calls = [];
    const fake = (body) => ({ data: { result: { structuredContent: { outcome: 'ready', data: body } } }, status: 200 });
    const perform = (inputData, response) =>
      App.creates.message_tradehand.operation.perform(
        { request: async (r) => { calls.push(r.body.params); return response; }, errors: {} },
        { inputData },
      );
    const out = await perform(
      { text: 'my tap leaks' },
      fake({ quoteToken: 'q1', replied: true, businessMessages: [{ body: 'Hi' }, { body: 'Where?' }] }),
    );
    expect(out).toMatchObject({ quoteToken: 'q1', replied: true, reply: 'Hi\n\nWhere?' });
    await perform({ text: 'Leeds', quoteToken: 'q1' }, fake({ quoteToken: 'q1', replied: false }));
    expect(calls[0]).toEqual({ name: 'message_trader', arguments: { text: 'my tap leaks' } });
    expect(calls[1].arguments).toEqual({ text: 'Leeds', quoteToken: 'q1' });
  });

  test('get_tradehand_reply reads quote_get by token (mocked)', async () => {
    const calls = [];
    const out = await App.creates.get_tradehand_reply.operation.perform(
      {
        request: async (r) => {
          calls.push(r.body.params);
          return { status: 200, data: { result: { structuredContent: { outcome: 'ready', data: { businessMessages: [{ body: 'Hi' }] } } } } };
        },
        errors: {},
      },
      { inputData: { quoteToken: 'q1' } },
    );
    expect(out).toEqual({ id: 'q1', quoteToken: 'q1', replied: true, reply: 'Hi' });
    expect(calls[0]).toEqual({ name: 'quote_get', arguments: { token: 'q1' } });
  });
});
