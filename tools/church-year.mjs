// Waterside Office — the seasons of the Church year.
//
// The app works out the season from the date (Advent Sunday is the Sunday nearest
// 30 November; Lent and Easter follow Easter Day). In a season it adds, on top of the
// ordinary Office:
//   · the collect of the week, said first among the collects (1662 order), and
//   · the Epistle (Morning Prayer) and Gospel (Evening Prayer) appointed for the Sunday,
//     read through the week after the day's lesson.
// The continuous-reading plan and the psalter carry on unchanged.
//
// Texts: Book of Common Prayer (1662). Modern wording by Waterside Press, made the same
// way as tools/modern.mjs (thee/thou → you, -eth → -s, Ghost → Spirit; nothing added or
// taken away). Only Advent is written so far; other seasons fall back to the ordinary Office.

const ADVENT_1 = {
  title: 'The First Sunday in Advent',
  collect: {
    title: 'The Collect for the First Sunday in Advent',
    source: 'Book of Common Prayer (1662), the First Sunday in Advent',
    text: 'Almighty God, give us grace that we may cast away the works of darkness, and put upon us the armour of light, now in the time of this mortal life, in which thy Son Jesus Christ came to visit us in great humility; that in the last day, when he shall come again in his glorious Majesty to judge both the quick and the dead, we may rise to the life immortal, through him who liveth and reigneth with thee and the Holy Ghost, now and ever. Amen.',
    note: '“The quick and the dead”: the living and the dead.',
    modern: 'Almighty God, give us grace that we may cast away the works of darkness, and put on the armour of light, now in the time of this mortal life, in which your Son Jesus Christ came to visit us in great humility; that on the last day, when he shall come again in his glorious majesty to judge both the living and the dead, we may rise to the life immortal; through him who lives and reigns with you and the Holy Spirit, now and for ever. Amen.',
  },
  epistle: 'Romans 13:8-14',
  gospel: 'Matthew 21:1-13',
};

export const seasons = {
  advent: {
    name: 'Advent',
    about: 'The season of preparation for the coming of Christ: his first coming in great humility, and his coming again in glory to judge the world.',
    // 1662 rubric: the First Sunday's collect "is to be repeated every day, with the other
    // Collects in Advent, until Christmas-Eve."
    everyDay: ADVENT_1.collect,
    weeks: [
      ADVENT_1,
      {
        title: 'The Second Sunday in Advent',
        collect: {
          title: 'The Collect for the Second Sunday in Advent',
          source: 'Book of Common Prayer (1662), the Second Sunday in Advent',
          text: 'Blessed Lord, who hast caused all holy Scriptures to be written for our learning; Grant that we may in such wise hear them, read, mark, learn, and inwardly digest them, that by patience, and comfort of thy holy Word, we may embrace, and ever hold fast the blessed hope of everlasting life, which thou hast given us in our Saviour Jesus Christ. Amen.',
          note: '',
          modern: 'Blessed Lord, who caused all holy Scriptures to be written for our learning: Grant that we may so hear them, read, mark, learn, and inwardly digest them, that by patience and the comfort of your holy Word we may embrace and ever hold fast the blessed hope of everlasting life, which you have given us in our Saviour Jesus Christ. Amen.',
        },
        epistle: 'Romans 15:4-13',
        gospel: 'Luke 21:25-33',
      },
      {
        title: 'The Third Sunday in Advent',
        collect: {
          title: 'The Collect for the Third Sunday in Advent',
          source: 'Book of Common Prayer (1662), the Third Sunday in Advent',
          text: 'O Lord Jesu Christ, who at thy first coming didst send thy messenger to prepare thy way before thee; Grant that the ministers and stewards of thy mysteries may likewise so prepare and make ready thy way, by turning the hearts of the disobedient to the wisdom of the just, that at thy second coming to judge the world we may be found an acceptable people in thy sight, who livest and reignest with the Father and the Holy Spirit, ever one God, world without end. Amen.',
          note: '“Thy messenger”: John the Baptist (Malachi 3:1; Matthew 11:10).',
          modern: 'O Lord Jesus Christ, who at your first coming sent your messenger to prepare your way before you: Grant that the ministers and stewards of your mysteries may likewise so prepare and make ready your way, by turning the hearts of the disobedient to the wisdom of the just, that at your second coming to judge the world we may be found an acceptable people in your sight; who live and reign with the Father and the Holy Spirit, ever one God, world without end. Amen.',
        },
        epistle: '1 Corinthians 4:1-5',
        gospel: 'Matthew 11:2-10',
      },
      {
        title: 'The Fourth Sunday in Advent',
        collect: {
          title: 'The Collect for the Fourth Sunday in Advent',
          source: 'Book of Common Prayer (1662), the Fourth Sunday in Advent',
          text: 'O Lord, raise up (we pray thee) thy power, and come among us, and with great might succour us; that whereas, through our sins and wickedness, we are sore let and hindered in running the race that is set before us, thy bountiful grace and mercy may speedily help and deliver us; through the satisfaction of thy Son our Lord, to whom with thee and the Holy Ghost be honour and glory, world without end. Amen.',
          note: '“Succour”: help. “Sore let and hindered”: greatly held back; “let” is an old word for hinder, as in “without let or hindrance”. “Satisfaction”: Christ’s full payment for our sins.',
          modern: 'O Lord, raise up, we pray, your power, and come among us, and with great might help us; that whereas, through our sins and wickedness, we are greatly hindered in running the race that is set before us, your bountiful grace and mercy may speedily help and deliver us; through the satisfaction of your Son our Lord, to whom with you and the Holy Spirit be honour and glory, world without end. Amen.',
        },
        epistle: 'Philippians 4:4-7',
        gospel: 'John 1:19-28',
      },
    ],
  },
};

// Every reference must be in the bundled KJV; build.mjs checks this.
export const allRefs = () => Object.values(seasons).flatMap((s) => s.weeks.flatMap((w) => [w.epistle, w.gospel]));
