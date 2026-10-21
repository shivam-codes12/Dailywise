import type { Lesson } from '../../../shared/types.js';
import type { StoredLesson } from '../models/lesson.model.js';
type QuestionInput = [
  prompt: string,
  answer: string,
  wrong1: string,
  wrong2: string,
  explanation: string,
];
function lesson(
  index: number,
  topic: string,
  title: string,
  description: string,
  introduction: string,
  example: Lesson['example'],
  inputs: QuestionInput[],
): StoredLesson {
  const solutions: StoredLesson['solutions'] = {};
  const questions = inputs.map(([prompt, answer, wrong1, wrong2, explanation], i) => {
    const values = [answer, wrong1, wrong2];
    const shift = (i + index) % 3;
    const choices = values.map((_, j) => ({
      id: String.fromCharCode(97 + j),
      label: values[(j + shift) % 3],
    }));
    const id = `q${i + 1}`;
    solutions[id] = { choiceId: choices.find((c) => c.label === answer)!.id, explanation };
    return { id, prompt, choices };
  });
  const id = `everyday-${index + 1}-v1`;
  return {
    _id: id,
    id,
    version: 1,
    rotationIndex: index,
    topic,
    title,
    description,
    introduction,
    example,
    questions,
    solutions,
  };
}

export const lessons: StoredLesson[] = [
  lesson(
    0,
    'Everyday money',
    'Get your change right',
    'A small skill that makes every shopping trip a little easier.',
    'Your change is the money you pay minus the cost. Start with the amount you handed over, then take away the price.',
    {
      question: 'A snack costs ₹35. You pay ₹50.',
      answer: 'Your change is ₹15.',
      explanation: '₹50 − ₹35 = ₹15.',
    },
    [
      [
        'Your bill is ₹75. You pay ₹100. How much change do you get?',
        '₹25',
        '₹15',
        '₹35',
        '₹100 − ₹75 = ₹25. That is the amount to get back.',
      ],
      [
        'Fruit costs ₹120. You pay ₹200. What is your change?',
        '₹80',
        '₹60',
        '₹90',
        '₹200 − ₹120 = ₹80.',
      ],
      [
        'A bus ticket costs ₹18. You pay ₹50. What should you get back?',
        '₹32',
        '₹22',
        '₹38',
        '₹50 − ₹18 = ₹32.',
      ],
    ],
  ),
  lesson(
    1,
    'Smart shopping',
    'Find the better deal',
    'Look past the pack size. Learn what you are really paying.',
    'To compare packs, find the cost of one item or one kilogram. Divide the total price by the quantity. A lower unit price is cheaper for the same amount.',
    {
      question: 'Three notebooks cost ₹60.',
      answer: 'One notebook costs ₹20.',
      explanation: '₹60 ÷ 3 = ₹20 per notebook.',
    },
    [
      [
        'Four pencils cost ₹40. How much does one pencil cost?',
        '₹10',
        '₹8',
        '₹12',
        '₹40 ÷ 4 = ₹10 for one pencil.',
      ],
      [
        'Rice is ₹100 for 2 kg or ₹60 for 1 kg. Which has the lower price per kg?',
        'The 2 kg pack',
        'The 1 kg pack',
        'Both are the same',
        '₹100 ÷ 2 = ₹50 per kg. That is less than ₹60 per kg.',
      ],
      [
        'Six eggs cost ₹48. What is the price of one egg?',
        '₹8',
        '₹6',
        '₹12',
        '₹48 ÷ 6 = ₹8 per egg.',
      ],
    ],
  ),
  lesson(
    2,
    'Everyday money',
    'Split it fairly',
    'Shared lunch? Shared ride? Make the numbers work for everyone.',
    'When everyone pays an equal share, divide the total cost by the number of people. Each person pays the same amount.',
    {
      question: 'Three friends share a ₹150 bill.',
      answer: 'Each friend pays ₹50.',
      explanation: '₹150 ÷ 3 people = ₹50 each.',
    },
    [
      [
        'Four friends share a ₹200 meal equally. How much does each pay?',
        '₹50',
        '₹40',
        '₹60',
        '₹200 ÷ 4 = ₹50 each. Four shares of ₹50 add up to ₹200.',
      ],
      [
        'A ₹90 ride is shared equally by three people. What is one share?',
        '₹30',
        '₹45',
        '₹20',
        '₹90 ÷ 3 = ₹30 per person.',
      ],
      [
        'Two people split ₹350 equally. How much does each pay?',
        '₹175',
        '₹150',
        '₹125',
        'Half of ₹350 is ₹175. ₹175 + ₹175 = ₹350.',
      ],
    ],
  ),
  lesson(
    3,
    'Smart shopping',
    'Make sense of 10% off',
    'A quick way to check a sale price in your head.',
    'Ten percent means one tenth. Divide a price by 10 to find 10%. For a 10% discount, take that amount off the original price.',
    {
      question: 'A ₹200 bag has 10% off.',
      answer: 'You pay ₹180.',
      explanation: '10% of ₹200 is ₹20. ₹200 − ₹20 = ₹180.',
    },
    [
      ['What is 10% of ₹500?', '₹50', '₹5', '₹100', '₹500 ÷ 10 = ₹50.'],
      [
        'A ₹300 shirt has 10% off. What is the sale price?',
        '₹270',
        '₹290',
        '₹250',
        '10% is ₹30. ₹300 − ₹30 = ₹270.',
      ],
      [
        'A ₹100 notebook has 20% off. How much do you save?',
        '₹20',
        '₹10',
        '₹80',
        '10% is ₹10, so 20% is ₹20. That is the saving, not the final price.',
      ],
    ],
  ),
  lesson(
    4,
    'Smart shopping',
    'A quarter off, made easy',
    'Understand those 25% discount signs without the guesswork.',
    'Twenty-five percent is one quarter. Divide a price by 4 to find the saving, then subtract the saving from the price.',
    {
      question: 'A ₹400 item has 25% off.',
      answer: 'You save ₹100 and pay ₹300.',
      explanation: '₹400 ÷ 4 = ₹100. ₹400 − ₹100 = ₹300.',
    },
    [
      ['What is one quarter of ₹200?', '₹50', '₹25', '₹100', '₹200 ÷ 4 = ₹50.'],
      [
        'A ₹600 bag has 25% off. How much do you save?',
        '₹150',
        '₹100',
        '₹450',
        '₹600 ÷ 4 = ₹150 saved.',
      ],
      [
        'A ₹100 toy has 25% off. What do you pay?',
        '₹75',
        '₹25',
        '₹50',
        'The saving is ₹25. ₹100 − ₹25 = ₹75 to pay.',
      ],
    ],
  ),
  lesson(
    5,
    'Useful numbers',
    'Little measures, big help',
    'Get comfortable with grams, kilograms, and everyday quantities.',
    'One kilogram is 1,000 grams. Half a kilogram is 500 grams. A quarter of a kilogram is 250 grams. Add smaller amounts to make a whole.',
    {
      question: 'Two bags each contain 500 g of rice.',
      answer: 'Together they contain 1 kg.',
      explanation: '500 g + 500 g = 1,000 g = 1 kg.',
    },
    [
      ['How many grams are in half a kilogram?', '500 g', '250 g', '100 g', '1,000 g ÷ 2 = 500 g.'],
      [
        'Four packets each weigh 250 g. What is their total weight?',
        '1 kg',
        '500 g',
        '2 kg',
        '4 × 250 g = 1,000 g, which is 1 kg.',
      ],
      [
        'You need 1 kg of flour and already have 750 g. How much more do you need?',
        '250 g',
        '500 g',
        '150 g',
        '1,000 g − 750 g = 250 g.',
      ],
    ],
  ),
  lesson(
    6,
    'Everyday time',
    'Be on time, every time',
    'Turn a timetable into a plan you can actually use.',
    'To find an arrival time, add the travel time to the start time. Remember that 60 minutes make one hour.',
    {
      question: 'You leave at 9:40 am. The trip takes 30 minutes.',
      answer: 'You arrive at 10:10 am.',
      explanation: '20 minutes gets you to 10:00, then add 10 more minutes.',
    },
    [
      [
        'A bus leaves at 8:15 am. The ride takes 30 minutes. When do you arrive?',
        '8:45 am',
        '8:30 am',
        '9:15 am',
        '8:15 am plus 30 minutes is 8:45 am.',
      ],
      [
        'Your class starts at 10:00 am. Walking takes 20 minutes. When should you leave to arrive exactly on time?',
        '9:40 am',
        '9:50 am',
        '9:20 am',
        'Take 20 minutes away from 10:00 am to get 9:40 am.',
      ],
      [
        'A train leaves at 2:50 pm and takes 25 minutes. What is the arrival time?',
        '3:15 pm',
        '3:05 pm',
        '3:25 pm',
        '10 minutes gets you to 3:00 pm. Another 15 minutes gets you to 3:15 pm.',
      ],
    ],
  ),
  lesson(
    7,
    'Everyday money',
    'Know what is left',
    'A simple subtraction can help you plan the rest of your day.',
    'Add up what you spend, then subtract it from the amount you started with. The result is what you have left.',
    {
      question: 'You have ₹200 and spend ₹60 on travel and ₹40 on lunch.',
      answer: 'You have ₹100 left.',
      explanation: '₹60 + ₹40 = ₹100 spent. ₹200 − ₹100 = ₹100 left.',
    },
    [
      [
        'You have ₹500 and spend ₹180. How much is left?',
        '₹320',
        '₹280',
        '₹380',
        '₹500 − ₹180 = ₹320.',
      ],
      [
        'You start with ₹300 and spend ₹50, then ₹75. What is left?',
        '₹175',
        '₹225',
        '₹125',
        'You spent ₹125 altogether. ₹300 − ₹125 = ₹175.',
      ],
      [
        'You have ₹100 left and need a ₹35 ticket. What will remain?',
        '₹65',
        '₹75',
        '₹55',
        '₹100 − ₹35 = ₹65.',
      ],
    ],
  ),
  lesson(
    8,
    'Smart shopping',
    'Check your bill',
    'Add a few prices and know your total before you pay.',
    'Add the prices of all the items to check a bill. Group round numbers first if that makes the addition easier.',
    {
      question: 'Milk is ₹30, bread ₹25, and fruit ₹20.',
      answer: 'The total is ₹75.',
      explanation: '₹30 + ₹20 = ₹50. Add ₹25 to get ₹75.',
    },
    [
      [
        'A pen costs ₹15 and a notebook ₹45. What is the total?',
        '₹60',
        '₹55',
        '₹70',
        '₹15 + ₹45 = ₹60.',
      ],
      [
        'You buy items for ₹25, ₹50, and ₹25. What is the bill?',
        '₹100',
        '₹75',
        '₹125',
        '₹25 + ₹25 = ₹50. Another ₹50 makes ₹100.',
      ],
      [
        'Two ₹30 tickets and one ₹20 ticket cost how much?',
        '₹80',
        '₹50',
        '₹90',
        '2 × ₹30 = ₹60. Add ₹20 to get ₹80.',
      ],
    ],
  ),
  lesson(
    9,
    'Useful numbers',
    'Make just enough',
    'Scale a simple recipe up or down without wasting ingredients.',
    'For half as many people, halve every ingredient. For twice as many people, double every ingredient. Change all the amounts by the same factor.',
    {
      question: 'A recipe for four uses 2 cups of rice. You are cooking for two.',
      answer: 'Use 1 cup of rice.',
      explanation: 'Two people are half of four, so halve 2 cups.',
    },
    [
      [
        'A recipe for two uses 1 cup of rice. How much is needed for four?',
        '2 cups',
        '3 cups',
        'Half a cup',
        'Four people are twice as many as two. Double 1 cup to get 2 cups.',
      ],
      [
        'A recipe uses 4 tomatoes for four people. How many for two?',
        '2 tomatoes',
        '1 tomato',
        '3 tomatoes',
        'Half as many people need half of 4 tomatoes: 2.',
      ],
      [
        'You double a recipe that uses 3 cups of water. How much water is needed?',
        '6 cups',
        '5 cups',
        '9 cups',
        'Double means multiply by 2. 3 × 2 = 6 cups.',
      ],
    ],
  ),
  lesson(
    10,
    'Useful numbers',
    'Small amounts add up',
    'See how repeating a little amount changes the total.',
    'When you add the same amount each day, multiply that amount by the number of days. Count only the days mentioned in the question.',
    {
      question: 'You put ₹10 in a jar each day for five days.',
      answer: 'The jar holds ₹50.',
      explanation: '₹10 × 5 days = ₹50.',
    },
    [
      [
        'You put ₹20 in a jar each day for seven days. What is the total?',
        '₹140',
        '₹120',
        '₹160',
        '₹20 × 7 = ₹140.',
      ],
      [
        'You collect 3 tokens each day for four days. How many tokens is that?',
        '12 tokens',
        '7 tokens',
        '16 tokens',
        '3 × 4 = 12 tokens.',
      ],
      [
        'You add ₹50 each week for four weeks. How much have you added?',
        '₹200',
        '₹150',
        '₹250',
        '₹50 × 4 = ₹200.',
      ],
    ],
  ),
  lesson(
    11,
    'Everyday time',
    'Make minutes make sense',
    'Compare activities and understand where your time goes.',
    'One hour is 60 minutes. Convert hours to minutes to compare durations or add them together.',
    {
      question: 'A task takes 1 hour and 15 minutes.',
      answer: 'That is 75 minutes.',
      explanation: '60 + 15 = 75 minutes.',
    },
    [
      [
        'How many minutes are in one and a half hours?',
        '90 minutes',
        '75 minutes',
        '100 minutes',
        'One hour is 60 minutes and half an hour is 30. 60 + 30 = 90.',
      ],
      [
        'Which takes less time: 45 minutes or 1 hour?',
        '45 minutes',
        '1 hour',
        'Both take the same time',
        'One hour is 60 minutes. 45 minutes is 15 minutes shorter.',
      ],
      [
        'Two tasks take 25 minutes and 35 minutes. What is the total?',
        '1 hour',
        '50 minutes',
        '1 hour 10 minutes',
        '25 + 35 = 60 minutes, which is 1 hour.',
      ],
    ],
  ),
  lesson(
    12,
    'Smart shopping',
    'Count the whole pack',
    'Work out how many items you get before buying more.',
    'Multiply the number of packs by the items in each pack. To find how many packs you need, divide the number of items you want by the pack size.',
    {
      question: 'You buy three packs with four biscuits each.',
      answer: 'You get 12 biscuits.',
      explanation: '3 packs × 4 biscuits = 12 biscuits.',
    },
    [
      [
        'Two packs have 6 pencils each. How many pencils do you get?',
        '12',
        '8',
        '18',
        '2 × 6 = 12 pencils.',
      ],
      [
        'You need 15 cups. Each pack has 5. How many packs do you need?',
        '3 packs',
        '5 packs',
        '2 packs',
        '15 ÷ 5 = 3 packs.',
      ],
      [
        'Four packs each cost ₹25. What is the total cost?',
        '₹100',
        '₹75',
        '₹125',
        '4 × ₹25 = ₹100.',
      ],
    ],
  ),
  lesson(
    13,
    'Useful numbers',
    'Everyday distances',
    'Break a journey into smaller, easier numbers.',
    'Add distances for the whole journey. If you travel the same route there and back, double the one-way distance.',
    {
      question: 'The shop is 2 km away. You walk there and back.',
      answer: 'You walk 4 km in total.',
      explanation: '2 km there + 2 km back = 4 km.',
    },
    [
      [
        'The library is 3 km away. How far is a return trip on the same route?',
        '6 km',
        '3 km',
        '9 km',
        '3 km there + 3 km back = 6 km.',
      ],
      [
        'You travel 5 km, then 4 km. What is the total distance?',
        '9 km',
        '10 km',
        '1 km',
        '5 + 4 = 9 km.',
      ],
      [
        'A route is 10 km long. You have covered 6 km. How far is left?',
        '4 km',
        '6 km',
        '16 km',
        '10 − 6 = 4 km left.',
      ],
    ],
  ),
];

export function publicLesson(value: StoredLesson): Lesson {
  const { id, version, topic, title, description, introduction, example, questions } = value;
  return { id, version, topic, title, description, introduction, example, questions };
}
