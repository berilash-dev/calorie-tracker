import type { Food, Unit } from './food';

// Typical values per 100 g, for plain foods. Brands and recipes vary.
// name | calories | protein | carbs | fat | other units (label = grams)
const LIST = `
White rice, cooked|130|2.7|28.2|0.3|cup=158
Brown rice, cooked|123|2.7|25.6|1|cup=202
Pasta, cooked|158|5.8|30.9|0.9|cup=140
Oats, dry|379|13.2|67.7|6.5|cup=81
White bread|266|8.9|49.4|3.3|slice=28
Wholemeal bread|252|12.5|42.7|3.5|slice=32
Roti or chapati|297|9.8|46.1|7.5|piece=40
Flour tortilla|312|8.2|51|8|piece=49
Potato, boiled|87|1.9|20.1|0.1|medium potato=136
Sweet potato, baked|90|2|20.7|0.2|medium potato=114
French fries|312|3.4|41.4|14.7|medium serving=117
Chicken breast, cooked|165|31|0|3.6|breast=172
Chicken thigh, cooked, no skin|209|25.9|0|10.9|thigh=52
Beef mince, cooked|250|25.9|0|15.4|
Salmon, cooked|206|22.1|0|12.4|fillet=178
Tuna, canned in water|116|25.5|0|0.8|can=165
Prawns, cooked|99|24|0.2|0.3|
Egg, boiled|155|12.6|1.1|10.6|egg=50
Egg, fried|196|13.6|0.8|14.8|egg=46
Tofu, firm|144|17.3|2.8|8.7|cup=252
Paneer|313|18|4|25|
Lentils, cooked|116|9|20.1|0.4|cup=198
Chickpeas, cooked|164|8.9|27.4|2.6|cup=164
Kidney beans, cooked|127|8.7|22.8|0.5|cup=177
Whole milk|61|3.2|4.8|3.3|cup=244
Skimmed milk|34|3.4|5|0.1|cup=245
Plain yogurt, whole milk|61|3.5|4.7|3.3|cup=245
Greek yogurt, fat free|59|10.2|3.6|0.4|cup=245
Cheddar cheese|403|22.9|3.1|33.3|slice=28
Butter|717|0.9|0.1|81.1|tbsp=14.2
Olive oil|884|0|0|100|tbsp=13.5,tsp=4.5
Peanut butter|588|25.1|20|50|tbsp=16
Almonds|579|21.2|21.6|49.9|handful=28
Apple|52|0.3|13.8|0.2|medium apple=182
Banana|89|1.1|22.8|0.3|medium banana=118
Orange|47|0.9|11.8|0.1|medium orange=131
Grapes|69|0.7|18.1|0.2|cup=151
Mango|60|0.8|15|0.4|cup=165
Strawberries|32|0.7|7.7|0.3|cup=144
Avocado|160|2|8.5|14.7|half=100
Broccoli, cooked|35|2.4|7.2|0.4|cup=156
Carrot, raw|41|0.9|9.6|0.2|medium carrot=61
Tomato|18|0.9|3.9|0.2|medium tomato=123
Cucumber|15|0.7|3.6|0.1|cup=104
Spinach, raw|23|2.9|3.6|0.4|cup=30
Onion, raw|40|1.1|9.3|0.1|medium onion=110
Lettuce|15|1.4|2.9|0.2|cup=36
Sugar|387|0|100|0|tsp=4.2
Honey|304|0.3|82.4|0|tbsp=21
Cheese pizza|266|11.4|33.3|9.8|slice=107
Dark chocolate|598|7.8|45.9|42.6|square=10
Crisps|536|7|53|34.6|small bag=28
Cola|42|0|10.6|0|can=368
Orange juice|45|0.7|10.4|0.2|cup=248
`;

export const GRAM: Unit = { label: 'g', grams: 1 };

export const FOODS: Food[] = LIST.trim().split('\n').map((line) => {
  const [name, kcal, protein, carbs, fat, units] = line.split('|');
  return {
    id: name.toLowerCase().replace(/[^a-z]+/g, '-'),
    name,
    per100: { kcal: +kcal, protein: +protein, carbs: +carbs, fat: +fat },
    units: [GRAM, ...units.split(',').filter(Boolean).map((u) => {
      const [label, grams] = u.split('=');
      return { label, grams: +grams };
    })],
  };
}).sort((a, b) => a.name.localeCompare(b.name));
