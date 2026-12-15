// --- WORD GRID LOGIC ---
const WG_CLUE_EASY = [
  {'type':'length','val':4},
  {'type':'length','val':5},
  {'type':'length','val':6},
  {'type':'length','val':7},
  {'type':'length_max','val':7},
  {'type':'length_min','val':4},
  {'type':'contains','val':'A'},
  {'type':'contains','val':'E'},
  {'type':'contains','val':'I'},
  {'type':'contains','val':'O'},
  {'type':'contains','val':'U'},
  {'type':'contains','val':'R'},
  {'type':'contains','val':'N'},
  {'type':'contains','val':'T'},
  {'type':'contains','val':'S'},
  {'type':'contains','val':'M'},
  {'type':'contains','val':'K'},
  {'type':'contains','val':'AN'},
  {'type':'contains','val':'AR'},
  {'type':'contains','val':'RA'},
  {'type':'contains','val':'AK'},
  {'type':'contains','val':'KA'},
  {'type':'contains','val':'TA'},
  {'type':'contains','val':'SA'},
  {'type':'contains','val':'OB'},
  {'type':'contains','val':'IM'},
  {'type':'contains_multiple','val':['A','I']},
  {'type':'contains_multiple','val':['A','E']},
  {'type':'starts_with','val':'B'},
  {'type':'starts_with','val':'M'},
  {'type':'starts_with','val':'P'},
  {'type':'starts_with','val':'S'},
  {'type':'starts_with','val':'K'},
  {'type':'starts_with','val':'T'},
  {'type':'ends_with','val':'A'},
  {'type':'ends_with','val':'I'},
  {'type':'ends_with','val':'N'},
  {'type':'ends_with','val':'R'},
  {'type':'ends_with','val':'S'},
  {'type':'ends_with','val':'H'},
  {'type':'starts_vowel','val':true},
  {'type':'ends_consonant','val':true},
  {'type':'length_max','val':5},
  {'type':'length_max','val':6},
  {'type':'contains','val':'D'},
  {'type':'contains','val':'F'},
  {'type':'contains','val':'G'},
  {'type':'contains','val':'L'},
  {'type':'contains','val':'P'},
  {'type':'contains','val':'X'},
  {'type':'contains','val':'Y'},
  {'type':'ends_with','val':'D'},
  {'type':'ends_with','val':'G'},
  {'type':'ends_with','val':'K'},
  {'type':'ends_with','val':'L'},
  {'type':'ends_with','val':'P'},
  {'type':'ends_with','val':'T'},
  {'type':'starts_with','val':'A'},
  {'type':'starts_with','val':'C'},
  {'type':'starts_with','val':'D'},
  {'type':'starts_with','val':'E'},
  {'type':'starts_with','val':'F'},
  {'type':'starts_with','val':'G'},
  {'type':'starts_with','val':'I'},
  {'type':'starts_with','val':'J'},
  {'type':'starts_with','val':'L'},
  {'type':'starts_with','val':'N'},
  {'type':'starts_with','val':'O'},
  {'type':'starts_with','val':'R'},
  {'type':'starts_with','val':'U'},
  {'type':'starts_with','val':'V'},
  {'type':'starts_with','val':'Z'}
];

const WG_CLUE_MEDIUM = [
  {'type':'length','val':8},
  {'type':'length','val':9},
  {'type':'length','val':10},
  {'type':'length','val':11},
  {'type':'length_range','min':4,'max':6},
  {'type':'length_range','min':5,'max':7},
  {'type':'length_either','vals':[4,5]},
  {'type':'length_either','vals':[5,6]},
  {'type':'length_either','vals':[6,7]},
  {'type':'not_contains','val':'O'},
  {'type':'not_contains','val':'U'},
  {'type':'not_contains','val':'R'},
  {'type':'not_contains','val':'N'},
  {'type':'not_contains','val':'T'},
  {'type':'not_contains','val':'S'},
  {'type':'not_contains_multiple','val':['A','E']},
  {'type':'not_contains_multiple','val':['I','O']},
  {'type':'not_contains_multiple','val':['U','E']},
  {'type':'not_contains_multiple','val':['R','N']},
  {'type':'not_contains_multiple','val':['G','S','U']},
  {'type':'contains','val':'B'},
  {'type':'contains','val':'P'},
  {'type':'contains','val':'D'},
  {'type':'contains','val':'G'},
  {'type':'contains','val':'L'},
  {'type':'contains','val':'EL'},
  {'type':'contains','val':'UM'},
  {'type':'contains','val':'IN'},
  {'type':'contains','val':'US'},
  {'type':'contains','val':'ER'},
  {'type':'contains','val':'ANG'},
  {'type':'contains','val':'TER'},
  {'type':'contains','val':'BER'},
  {'type':'contains','val':'KAN'},
  {'type':'contains','val':'PER'},
  {'type':'contains','val':'NYA'},
  {'type':'contains_multiple','val':['K','N']},
  {'type':'contains_multiple','val':['A','U']},
  {'type':'starts_with','val':'K'},
  {'type':'starts_with','val':'T'},
  {'type':'starts_with','val':'D'},
  {'type':'starts_with','val':'L'},
  {'type':'starts_with','val':'R'},
  {'type':'starts_with','val':'C'},
  {'type':'ends_with','val':'K'},
  {'type':'ends_with','val':'T'},
  {'type':'ends_with','val':'S'},
  {'type':'ends_with','val':'M'},
  {'type':'ends_with','val':'L'},
  {'type':'ends_with','val':'NG'},
  {'type':'min_vowels','val':3},
  {'type':'multiple_letter','val':'A'},
  {'type':'multiple_letter','val':'E'},
  {'type':'multiple_letter','val':'I'},
  {'type':'no_repeat_letter','val':true},
  {'type':'contains_multiple','val':['A','E']},
  {'type':'contains_multiple','val':['A','O']},
  {'type':'contains','val':'AB'},
  {'type':'contains','val':'AD'},
  {'type':'contains','val':'AL'},
  {'type':'contains','val':'AM'},
  {'type':'contains','val':'AN'},
  {'type':'contains','val':'AP'},
  {'type':'contains','val':'AR'},
  {'type':'contains','val':'AS'},
  {'type':'contains','val':'AT'},
  {'type':'contains_multiple','val':['B','I']},
  {'type':'contains_multiple','val':['B','P']},
  {'type':'contains','val':'BL'},
  {'type':'contains','val':'BO'},
  {'type':'contains_multiple','val':['C','K']},
  {'type':'contains_multiple','val':['D','T']},
  {'type':'contains_multiple','val':['E','G']},
  {'type':'contains_multiple','val':['E','I']},
  {'type':'contains_multiple','val':['E','L']},
  {'type':'contains_multiple','val':['E','U']},
  {'type':'contains','val':'EG'},
  {'type':'contains','val':'EM'},
  {'type':'contains','val':'EN'},
  {'type':'contains','val':'EP'},
  {'type':'contains','val':'ES'},
  {'type':'contains','val':'ET'},
  {'type':'contains','val':'EX'},
  {'type':'contains_multiple','val':['F','E']},
  {'type':'contains_multiple','val':['F','L']},
  {'type':'contains_multiple','val':['G','E']},
  {'type':'contains_multiple','val':['H','R']},
  {'type':'contains_multiple','val':['H','S']},
  {'type':'contains_multiple','val':['H','Y']},
  {'type':'contains','val':'ID'},
  {'type':'contains','val':'IG'},
  {'type':'contains','val':'IL'},
  {'type':'contains','val':'IS'},
  {'type':'contains_multiple','val':['K','C']},
  {'type':'contains_multiple','val':['K','N']},
  {'type':'contains_multiple','val':['K','T']},
  {'type':'contains_multiple','val':['L','I']},
  {'type':'contains_multiple','val':['L','M']},
  {'type':'contains_multiple','val':['L','R']},
  {'type':'contains_multiple','val':['L','T']},
  {'type':'contains','val':'LI'},
  {'type':'contains_multiple','val':['M','N']},
  {'type':'contains_multiple','val':['M','O']},
  {'type':'contains_multiple','val':['N','P']},
  {'type':'contains_multiple','val':['O','D']},
  {'type':'contains_multiple','val':['O','P']},
  {'type':'contains_multiple','val':['O','U']},
  {'type':'contains_multiple','val':['O','R']},
  {'type':'contains','val':'OB'},
  {'type':'contains','val':'OG'},
  {'type':'contains','val':'OL'},
  {'type':'contains','val':'OM'},
  {'type':'contains','val':'ON'},
  {'type':'contains','val':'OO'},
  {'type':'contains','val':'OS'},
  {'type':'contains','val':'OT'},
  {'type':'contains_multiple','val':['P','H']},
  {'type':'contains_multiple','val':['P','O']},
  {'type':'contains','val':'PL'},
  {'type':'contains','val':'RI'},
  {'type':'contains_multiple','val':['S','T']},
  {'type':'contains_multiple','val':['S','Z']},
  {'type':'contains','val':'SL'},
  {'type':'contains','val':'SM'},
  {'type':'contains','val':'SU'},
  {'type':'contains_multiple','val':['T','S']},
  {'type':'contains_multiple','val':['U','G']},
  {'type':'contains_multiple','val':['U','Y']},
  {'type':'contains','val':'UL'},
  {'type':'contains','val':'UN'},
  {'type':'contains','val':'UP'},
  {'type':'contains','val':'UR'},
  {'type':'contains','val':'UT'},
  {'type':'contains_multiple','val':['W','A']},
  {'type':'not_contains','val':'A'},
  {'type':'not_contains_multiple','val':['A','N']},
  {'type':'not_contains_multiple','val':['A','P']},
  {'type':'not_contains_multiple','val':['A','S']},
  {'type':'not_contains_multiple','val':['A','U']},
  {'type':'not_contains_multiple','val':['E','G']},
  {'type':'not_contains_multiple','val':['E','I']},
  {'type':'not_contains_multiple','val':['E','N']},
  {'type':'not_contains_multiple','val':['E','P']},
  {'type':'not_contains_multiple','val':['E','R']},
  {'type':'not_contains_multiple','val':['E','S']},
  {'type':'not_contains_multiple','val':['E','T']},
  {'type':'not_contains_multiple','val':['I','O']},
  {'type':'not_contains_multiple','val':['I','P']},
  {'type':'not_contains_multiple','val':['I','R']},
  {'type':'not_contains_multiple','val':['I','T']},
  {'type':'not_contains_multiple','val':['P','U']},
  {'type':'not_contains_multiple','val':['T','U']},
  {'type':'not_contains_multiple','val':['U','L']},
  {'type':'ends_with','val':'AL'},
  {'type':'ends_with','val':'AR'},
  {'type':'ends_with','val':'AS'},
  {'type':'ends_with','val':'ER'},
  {'type':'ends_with','val':'ID'},
  {'type':'ends_with','val':'IS'},
  {'type':'ends_with','val':'ON'},
  {'type':'ends_with','val':'OR'},
  {'type':'ends_with','val':'OS'},
  {'type':'ends_with','val':'US'},
  {'type':'multiple_letter','val':'C'},
  {'type':'multiple_letter','val':'L'},
  {'type':'multiple_letter','val':'M'},
  {'type':'multiple_letter','val':'N'},
  {'type':'multiple_letter','val':'O'},
  {'type':'multiple_letter','val':'R'},
  {'type':'multiple_letter','val':'S'},
  {'type':'multiple_letter','val':'T'},
  {'type':'starts_with','val':'BA'},
  {'type':'starts_with','val':'BE'},
  {'type':'starts_with','val':'BO'},
  {'type':'starts_with','val':'CA'},
  {'type':'starts_with','val':'CO'},
  {'type':'starts_with','val':'DE'},
  {'type':'starts_with','val':'DO'},
  {'type':'starts_with','val':'DR'},
  {'type':'starts_with','val':'FO'},
  {'type':'starts_with','val':'GL'},
  {'type':'starts_with','val':'HE'},
  {'type':'starts_with','val':'IN'},
  {'type':'starts_with','val':'MA'},
  {'type':'starts_with','val':'MI'},
  {'type':'starts_with','val':'MO'},
  {'type':'starts_with','val':'PA'},
  {'type':'starts_with','val':'RA'},
  {'type':'starts_with','val':'SA'},
  {'type':'starts_with','val':'SC'},
  {'type':'starts_with','val':'SE'},
  {'type':'starts_with','val':'SL'},
  {'type':'starts_with','val':'UN'},
  {'type':'starts_with','val':'WA'}
];

const WG_CLUE_HARD = [
  {'type':'length','val':12},
  {'type':'length','val':13},
  {'type':'length','val':14},
  {'type':'length','val':15},
  {'type':'length_range','min':7,'max':9},
  {'type':'not_contains','val':'A'},
  {'type':'not_contains','val':'E'},
  {'type':'not_contains','val':'I'},
  {'type':'not_contains','val':'K'},
  {'type':'not_contains','val':'M'},
  {'type':'not_contains','val':'L'},
  {'type':'not_contains','val':'P'},
  {'type':'not_contains_multiple','val':['A','E','I']},
  {'type':'not_contains_multiple','val':['U','O','A']},
  {'type':'not_contains_multiple','val':['R','N','T']},
  {'type':'not_contains_multiple','val':['M','K','S']},
  {'type':'not_contains_multiple','val':['B','P','D']},
  {'type':'not_contains_multiple','val':['C','J','Y']},
  {'type':'not_contains_multiple','val':['E','O','T']},
  {'type':'contains','val':'J'},
  {'type':'contains','val':'Y'},
  {'type':'contains','val':'C'},
  {'type':'contains','val':'V'},
  {'type':'contains','val':'W'},
  {'type':'contains','val':'F'},
  {'type':'contains','val':'Z'},
  {'type':'contains','val':'X'},
  {'type':'contains','val':'Q'},
  {'type':'contains','val':'ALA'},
  {'type':'contains','val':'ERA'},
  {'type':'contains','val':'BEL'},
  {'type':'contains','val':'PAN'},
  {'type':'contains','val':'PRO'},
  {'type':'contains','val':'EKS'},
  {'type':'contains','val':'NYA'},
  {'type':'contains_multiple','val':['S','T']},
  {'type':'contains_multiple','val':['N','G']},
  {'type':'starts_with','val':'J'},
  {'type':'starts_with','val':'Y'},
  {'type':'starts_with','val':'G'},
  {'type':'starts_with','val':'W'},
  {'type':'starts_with','val':'C'},
  {'type':'starts_with','val':'F'},
  {'type':'starts_with','val':'Z'},
  {'type':'starts_with','val':'V'},
  {'type':'starts_with','val':'SY'},
  {'type':'ends_with','val':'G'},
  {'type':'ends_with','val':'P'},
  {'type':'ends_with','val':'D'},
  {'type':'ends_with','val':'V'},
  {'type':'ends_with','val':'Z'},
  {'type':'ends_with','val':'F'},
  {'type':'min_vowels','val':4},
  {'type':'multiple_letter','val':'O'},
  {'type':'multiple_letter','val':'U'},
  {'type':'multiple_letter','val':'R'},
  {'type':'double_letter','val':true},
  {'type':'no_repeat_letter','val':true},
  {'type':'not_contains_multiple','val':['A','C','E']},
  {'type':'not_contains_multiple','val':['A','C','R']},
  {'type':'not_contains_multiple','val':['A','C','U']},
  {'type':'not_contains_multiple','val':['A','D','S']},
  {'type':'not_contains_multiple','val':['A','E','I']},
  {'type':'not_contains_multiple','val':['A','E','O']},
  {'type':'not_contains_multiple','val':['A','E','P']},
  {'type':'not_contains_multiple','val':['A','E','S']},
  {'type':'not_contains_multiple','val':['A','E','T']},
  {'type':'not_contains_multiple','val':['A','G','R']},
  {'type':'not_contains_multiple','val':['A','I','L']},
  {'type':'not_contains_multiple','val':['A','I','M']},
  {'type':'not_contains_multiple','val':['A','I','O']},
  {'type':'not_contains_multiple','val':['A','L','N']},
  {'type':'not_contains_multiple','val':['A','L','P']},
  {'type':'not_contains_multiple','val':['A','L','R']},
  {'type':'not_contains_multiple','val':['A','M','D']},
  {'type':'not_contains_multiple','val':['A','M','O']},
  {'type':'not_contains_multiple','val':['A','M','S']},
  {'type':'not_contains_multiple','val':['A','N','D']},
  {'type':'not_contains_multiple','val':['A','N','S','R']},
  {'type':'not_contains_multiple','val':['A','P','S']},
  {'type':'not_contains_multiple','val':['A','R','S']},
  {'type':'not_contains_multiple','val':['A','S','T']},
  {'type':'not_contains_multiple','val':['A','T','S','N']},
  {'type':'not_contains_multiple','val':['C','E','S']},
  {'type':'not_contains_multiple','val':['C','G','I']},
  {'type':'not_contains_multiple','val':['C','O','P']},
  {'type':'not_contains_multiple','val':['C','T','U']},
  {'type':'not_contains_multiple','val':['D','E','N']},
  {'type':'not_contains_multiple','val':['D','G','I']},
  {'type':'not_contains_multiple','val':['D','I','M']},
  {'type':'not_contains_multiple','val':['D','I','S']},
  {'type':'not_contains_multiple','val':['D','O','S']},
  {'type':'not_contains_multiple','val':['E','A','C']},
  {'type':'not_contains_multiple','val':['E','G','I']},
  {'type':'not_contains_multiple','val':['E','I','L']},
  {'type':'not_contains_multiple','val':['E','I','N']},
  {'type':'not_contains_multiple','val':['E','I','S']},
  {'type':'not_contains_multiple','val':['E','I','T']},
  {'type':'not_contains_multiple','val':['E','L','N']},
  {'type':'not_contains_multiple','val':['E','M','N']},
  {'type':'not_contains_multiple','val':['E','M','O']},
  {'type':'not_contains_multiple','val':['E','N','A']},
  {'type':'not_contains_multiple','val':['E','O','P']},
  {'type':'not_contains_multiple','val':['E','O','S']},
  {'type':'not_contains_multiple','val':['E','R','T']},
  {'type':'not_contains_multiple','val':['E','T','R']},
  {'type':'not_contains_multiple','val':['G','I','A']},
  {'type':'not_contains_multiple','val':['G','I','R']},
  {'type':'not_contains_multiple','val':['G','N','U']},
  {'type':'not_contains_multiple','val':['G','O','A']},
  {'type':'not_contains_multiple','val':['G','P','U']},
  {'type':'not_contains_multiple','val':['I','C','N','G']},
  {'type':'not_contains_multiple','val':['I','N','O']},
  {'type':'not_contains_multiple','val':['I','N','T']},
  {'type':'not_contains_multiple','val':['I','R','U']},
  {'type':'not_contains_multiple','val':['L','O','R']},
  {'type':'not_contains_multiple','val':['L','P','U']},
  {'type':'not_contains_multiple','val':['M','A','N','G','O']},
  {'type':'not_contains_multiple','val':['M','E','R','G']},
  {'type':'not_contains_multiple','val':['M','O','P']},
  {'type':'not_contains_multiple','val':['M','O','S']},
  {'type':'not_contains_multiple','val':['N','B','S']},
  {'type':'not_contains_multiple','val':['O','E','D','M']},
  {'type':'not_contains_multiple','val':['O','P','R']},
  {'type':'not_contains_multiple','val':['O','R','L']},
  {'type':'not_contains_multiple','val':['R','A','N']},
  {'type':'not_contains_multiple','val':['R','D','E']},
  {'type':'not_contains_multiple','val':['R','E','D']},
  {'type':'not_contains_multiple','val':['R','E','M']},
  {'type':'not_contains_multiple','val':['S','A','O','D']},
  {'type':'not_contains_multiple','val':['S','D','R','T']},
  {'type':'not_contains_multiple','val':['S','G','I','N']},
  {'type':'not_contains_multiple','val':['T','M','R','E']},
  {'type':'not_contains_multiple','val':['T','S','L','O']},
  {'type':'not_contains_multiple','val':['U','S','D']},
  {'type':'not_contains_multiple','val':['U','S','D','L','C','M']}
];

const WG_CLUE_EASY_EN = [
  {'type':'length','val':4},
  {'type':'length','val':5},
  {'type':'length','val':6},
  {'type':'length','val':7},
  {'type':'length_max','val':7},
  {'type':'length_min','val':4},
  {'type':'contains','val':'A'},
  {'type':'contains','val':'E'},
  {'type':'contains','val':'I'},
  {'type':'contains','val':'O'},
  {'type':'contains','val':'U'},
  {'type':'contains','val':'ER'},
  {'type':'contains','val':'ST'},
  {'type':'contains','val':'EA'},
  {'type':'contains','val':'OU'},
  {'type':'contains','val':'TH'},
  {'type':'contains','val':'CH'},
  {'type':'contains','val':'IN'},
  {'type':'contains','val':'ON'},
  {'type':'contains','val':'AN'},
  {'type':'contains','val':'OB'},
  {'type':'contains','val':'IM'},
  {'type':'contains_multiple','val':['A','I']},
  {'type':'contains_multiple','val':['A','E']},
  {'type':'starts_with','val':'S'},
  {'type':'starts_with','val':'C'},
  {'type':'starts_with','val':'B'},
  {'type':'starts_with','val':'T'},
  {'type':'starts_with','val':'M'},
  {'type':'starts_with','val':'P'},
  {'type':'starts_with','val':'D'},
  {'type':'ends_with','val':'E'},
  {'type':'ends_with','val':'S'},
  {'type':'ends_with','val':'D'},
  {'type':'ends_with','val':'Y'},
  {'type':'ends_with','val':'T'},
  {'type':'ends_with','val':'N'},
  {'type':'starts_vowel','val':true},
  {'type':'ends_consonant','val':true},
  {'type':'length_max','val':5},
  {'type':'length_max','val':6},
  {'type':'contains','val':'D'},
  {'type':'contains','val':'F'},
  {'type':'contains','val':'G'},
  {'type':'contains','val':'K'},
  {'type':'contains','val':'L'},
  {'type':'contains','val':'N'},
  {'type':'contains','val':'P'},
  {'type':'contains','val':'T'},
  {'type':'contains','val':'X'},
  {'type':'contains','val':'Y'},
  {'type':'ends_with','val':'G'},
  {'type':'ends_with','val':'H'},
  {'type':'ends_with','val':'K'},
  {'type':'ends_with','val':'L'},
  {'type':'ends_with','val':'P'},
  {'type':'ends_with','val':'R'},
  {'type':'starts_with','val':'A'},
  {'type':'starts_with','val':'E'},
  {'type':'starts_with','val':'F'},
  {'type':'starts_with','val':'G'},
  {'type':'starts_with','val':'I'},
  {'type':'starts_with','val':'J'},
  {'type':'starts_with','val':'K'},
  {'type':'starts_with','val':'L'},
  {'type':'starts_with','val':'N'},
  {'type':'starts_with','val':'O'},
  {'type':'starts_with','val':'R'},
  {'type':'starts_with','val':'U'},
  {'type':'starts_with','val':'V'},
  {'type':'starts_with','val':'Z'}
];

const WG_CLUE_MEDIUM_EN = [
  {'type':'length','val':8},
  {'type':'length','val':9},
  {'type':'length','val':10},
  {'type':'length','val':11},
  {'type':'length_range','min':4,'max':6},
  {'type':'length_range','min':5,'max':7},
  {'type':'length_either','vals':[4,5]},
  {'type':'length_either','vals':[5,6]},
  {'type':'length_either','vals':[6,7]},
  {'type':'not_contains','val':'O'},
  {'type':'not_contains','val':'U'},
  {'type':'not_contains_multiple','val':['A','E']},
  {'type':'not_contains_multiple','val':['I','O']},
  {'type':'not_contains_multiple','val':['G','S','U']},
  {'type':'contains','val':'IGH'},
  {'type':'contains','val':'GHT'},
  {'type':'contains','val':'STA'},
  {'type':'contains','val':'REA'},
  {'type':'contains','val':'TER'},
  {'type':'contains','val':'AIN'},
  {'type':'contains','val':'ING'},
  {'type':'contains','val':'TION'},
  {'type':'contains','val':'ATE'},
  {'type':'contains','val':'PRO'},
  {'type':'contains','val':'PRE'},
  {'type':'contains','val':'CON'},
  {'type':'contains_multiple','val':['K','N']},
  {'type':'contains_multiple','val':['A','U']},
  {'type':'starts_with','val':'P'},
  {'type':'starts_with','val':'M'},
  {'type':'starts_with','val':'A'},
  {'type':'starts_with','val':'R'},
  {'type':'starts_with','val':'F'},
  {'type':'starts_with','val':'H'},
  {'type':'starts_with','val':'L'},
  {'type':'ends_with','val':'N'},
  {'type':'ends_with','val':'R'},
  {'type':'ends_with','val':'T'},
  {'type':'ends_with','val':'L'},
  {'type':'ends_with','val':'LY'},
  {'type':'ends_with','val':'ER'},
  {'type':'min_vowels','val':3},
  {'type':'multiple_letter','val':'A'},
  {'type':'multiple_letter','val':'E'},
  {'type':'multiple_letter','val':'I'},
  {'type':'no_repeat_letter','val':true},
  {'type':'contains_multiple','val':['A','E']},
  {'type':'contains_multiple','val':['A','O']},
  {'type':'contains','val':'AB'},
  {'type':'contains','val':'AD'},
  {'type':'contains','val':'AL'},
  {'type':'contains','val':'AM'},
  {'type':'contains','val':'AN'},
  {'type':'contains','val':'AP'},
  {'type':'contains','val':'AR'},
  {'type':'contains','val':'AS'},
  {'type':'contains','val':'AT'},
  {'type':'contains_multiple','val':['B','I']},
  {'type':'contains_multiple','val':['B','P']},
  {'type':'contains','val':'BL'},
  {'type':'contains','val':'BO'},
  {'type':'contains','val':'BR'},
  {'type':'contains_multiple','val':['C','K']},
  {'type':'contains_multiple','val':['D','T']},
  {'type':'contains_multiple','val':['E','G']},
  {'type':'contains_multiple','val':['E','I']},
  {'type':'contains_multiple','val':['E','L']},
  {'type':'contains_multiple','val':['E','U']},
  {'type':'contains','val':'ED'},
  {'type':'contains','val':'EE'},
  {'type':'contains','val':'EG'},
  {'type':'contains','val':'EL'},
  {'type':'contains','val':'EM'},
  {'type':'contains','val':'EN'},
  {'type':'contains','val':'EP'},
  {'type':'contains','val':'ER'},
  {'type':'contains','val':'ES'},
  {'type':'contains','val':'ET'},
  {'type':'contains','val':'EX'},
  {'type':'contains_multiple','val':['F','E']},
  {'type':'contains_multiple','val':['F','L']},
  {'type':'contains_multiple','val':['G','E']},
  {'type':'contains_multiple','val':['H','R']},
  {'type':'contains_multiple','val':['H','S']},
  {'type':'contains_multiple','val':['H','Y']},
  {'type':'contains','val':'ID'},
  {'type':'contains','val':'IG'},
  {'type':'contains','val':'IL'},
  {'type':'contains','val':'IN'},
  {'type':'contains','val':'IS'},
  {'type':'contains_multiple','val':['K','C']},
  {'type':'contains_multiple','val':['K','N']},
  {'type':'contains_multiple','val':['K','T']},
  {'type':'contains_multiple','val':['L','I']},
  {'type':'contains_multiple','val':['L','M']},
  {'type':'contains_multiple','val':['L','R']},
  {'type':'contains_multiple','val':['L','T']},
  {'type':'contains','val':'LI'},
  {'type':'contains_multiple','val':['M','N']},
  {'type':'contains_multiple','val':['M','O']},
  {'type':'contains_multiple','val':['N','P']},
  {'type':'contains_multiple','val':['O','D']},
  {'type':'contains_multiple','val':['O','P']},
  {'type':'contains_multiple','val':['O','U']},
  {'type':'contains_multiple','val':['O','R']},
  {'type':'contains','val':'OB'},
  {'type':'contains','val':'OG'},
  {'type':'contains','val':'OL'},
  {'type':'contains','val':'OM'},
  {'type':'contains','val':'ON'},
  {'type':'contains','val':'OO'},
  {'type':'contains','val':'OS'},
  {'type':'contains','val':'OT'},
  {'type':'contains','val':'OU'},
  {'type':'contains_multiple','val':['P','H']},
  {'type':'contains_multiple','val':['P','O']},
  {'type':'contains','val':'PH'},
  {'type':'contains','val':'PL'},
  {'type':'contains','val':'RI'},
  {'type':'contains_multiple','val':['S','T']},
  {'type':'contains_multiple','val':['S','Z']},
  {'type':'contains','val':'SH'},
  {'type':'contains','val':'SL'},
  {'type':'contains','val':'SM'},
  {'type':'contains','val':'ST'},
  {'type':'contains','val':'SU'},
  {'type':'contains_multiple','val':['T','S']},
  {'type':'contains','val':'TH'},
  {'type':'contains_multiple','val':['U','G']},
  {'type':'contains_multiple','val':['U','Y']},
  {'type':'contains','val':'UL'},
  {'type':'contains','val':'UM'},
  {'type':'contains','val':'UN'},
  {'type':'contains','val':'UP'},
  {'type':'contains','val':'UR'},
  {'type':'contains','val':'US'},
  {'type':'contains','val':'UT'},
  {'type':'contains_multiple','val':['W','A']},
  {'type':'not_contains','val':'A'},
  {'type':'not_contains_multiple','val':['A','N']},
  {'type':'not_contains_multiple','val':['A','P']},
  {'type':'not_contains_multiple','val':['A','S']},
  {'type':'not_contains_multiple','val':['A','U']},
  {'type':'not_contains_multiple','val':['E','G']},
  {'type':'not_contains_multiple','val':['E','I']},
  {'type':'not_contains_multiple','val':['E','N']},
  {'type':'not_contains_multiple','val':['E','P']},
  {'type':'not_contains_multiple','val':['E','R']},
  {'type':'not_contains_multiple','val':['E','S']},
  {'type':'not_contains_multiple','val':['E','T']},
  {'type':'not_contains_multiple','val':['I','O']},
  {'type':'not_contains_multiple','val':['I','P']},
  {'type':'not_contains_multiple','val':['I','R']},
  {'type':'not_contains_multiple','val':['I','T']},
  {'type':'not_contains_multiple','val':['P','U']},
  {'type':'not_contains_multiple','val':['T','U']},
  {'type':'not_contains_multiple','val':['U','L']},
  {'type':'ends_with','val':'AL'},
  {'type':'ends_with','val':'AR'},
  {'type':'ends_with','val':'AS'},
  {'type':'ends_with','val':'ED'},
  {'type':'ends_with','val':'ID'},
  {'type':'ends_with','val':'IS'},
  {'type':'ends_with','val':'ON'},
  {'type':'ends_with','val':'OR'},
  {'type':'ends_with','val':'OS'},
  {'type':'ends_with','val':'US'},
  {'type':'multiple_letter','val':'C'},
  {'type':'multiple_letter','val':'L'},
  {'type':'multiple_letter','val':'M'},
  {'type':'multiple_letter','val':'N'},
  {'type':'multiple_letter','val':'O'},
  {'type':'multiple_letter','val':'R'},
  {'type':'multiple_letter','val':'S'},
  {'type':'multiple_letter','val':'T'},
  {'type':'starts_with','val':'BA'},
  {'type':'starts_with','val':'BE'},
  {'type':'starts_with','val':'BO'},
  {'type':'starts_with','val':'BR'},
  {'type':'starts_with','val':'CA'},
  {'type':'starts_with','val':'CH'},
  {'type':'starts_with','val':'CL'},
  {'type':'starts_with','val':'CO'},
  {'type':'starts_with','val':'CR'},
  {'type':'starts_with','val':'DE'},
  {'type':'starts_with','val':'DO'},
  {'type':'starts_with','val':'DR'},
  {'type':'starts_with','val':'FO'},
  {'type':'starts_with','val':'GL'},
  {'type':'starts_with','val':'HE'},
  {'type':'starts_with','val':'IN'},
  {'type':'starts_with','val':'MA'},
  {'type':'starts_with','val':'MI'},
  {'type':'starts_with','val':'MO'},
  {'type':'starts_with','val':'PA'},
  {'type':'starts_with','val':'RA'},
  {'type':'starts_with','val':'SA'},
  {'type':'starts_with','val':'SC'},
  {'type':'starts_with','val':'SE'},
  {'type':'starts_with','val':'SL'},
  {'type':'starts_with','val':'ST'},
  {'type':'starts_with','val':'UN'},
  {'type':'starts_with','val':'WA'}
];

const WG_CLUE_HARD_EN = [
  {'type':'length','val':12},
  {'type':'length','val':13},
  {'type':'length','val':14},
  {'type':'length','val':15},
  {'type':'length_range','min':7,'max':9},
  {'type':'not_contains','val':'A'},
  {'type':'not_contains','val':'E'},
  {'type':'not_contains','val':'I'},
  {'type':'not_contains_multiple','val':['A','E','I']},
  {'type':'not_contains_multiple','val':['U','O','A']},
  {'type':'not_contains_multiple','val':['S','T','R']},
  {'type':'not_contains_multiple','val':['L','N','E']},
  {'type':'not_contains_multiple','val':['C','H','P']},
  {'type':'not_contains_multiple','val':['M','D','G']},
  {'type':'not_contains_multiple','val':['E','O','T']},
  {'type':'contains','val':'J'},
  {'type':'contains','val':'Q'},
  {'type':'contains','val':'Z'},
  {'type':'contains','val':'X'},
  {'type':'contains','val':'V'},
  {'type':'contains','val':'W'},
  {'type':'contains','val':'BB'},
  {'type':'contains','val':'ZZ'},
  {'type':'contains_multiple','val':['S','T']},
  {'type':'contains_multiple','val':['N','G']},
  {'type':'starts_with','val':'J'},
  {'type':'starts_with','val':'K'},
  {'type':'starts_with','val':'V'},
  {'type':'starts_with','val':'Z'},
  {'type':'starts_with','val':'Q'},
  {'type':'starts_with','val':'Y'},
  {'type':'starts_with','val':'U'},
  {'type':'starts_with','val':'O'},
  {'type':'ends_with','val':'K'},
  {'type':'ends_with','val':'M'},
  {'type':'ends_with','val':'P'},
  {'type':'ends_with','val':'Z'},
  {'type':'ends_with','val':'X'},
  {'type':'ends_with','val':'W'},
  {'type':'min_vowels','val':4},
  {'type':'multiple_letter','val':'O'},
  {'type':'multiple_letter','val':'U'},
  {'type':'multiple_letter','val':'R'},
  {'type':'double_letter','val':true},
  {'type':'no_repeat_letter','val':true},
  {'type':'contains','val':'CH'},
  {'type':'contains','val':'CL'},
  {'type':'contains','val':'CR'},
  {'type':'not_contains_multiple','val':['A','C','E']},
  {'type':'not_contains_multiple','val':['A','C','R']},
  {'type':'not_contains_multiple','val':['A','C','U']},
  {'type':'not_contains_multiple','val':['A','D','S']},
  {'type':'not_contains_multiple','val':['A','E','I']},
  {'type':'not_contains_multiple','val':['A','E','O']},
  {'type':'not_contains_multiple','val':['A','E','P']},
  {'type':'not_contains_multiple','val':['A','E','S']},
  {'type':'not_contains_multiple','val':['A','E','T']},
  {'type':'not_contains_multiple','val':['A','G','R']},
  {'type':'not_contains_multiple','val':['A','I','L']},
  {'type':'not_contains_multiple','val':['A','I','M']},
  {'type':'not_contains_multiple','val':['A','I','O']},
  {'type':'not_contains_multiple','val':['A','L','N']},
  {'type':'not_contains_multiple','val':['A','L','P']},
  {'type':'not_contains_multiple','val':['A','L','R']},
  {'type':'not_contains_multiple','val':['A','M','D']},
  {'type':'not_contains_multiple','val':['A','M','O']},
  {'type':'not_contains_multiple','val':['A','M','S']},
  {'type':'not_contains_multiple','val':['A','N','D']},
  {'type':'not_contains_multiple','val':['A','N','S','R']},
  {'type':'not_contains_multiple','val':['A','P','S']},
  {'type':'not_contains_multiple','val':['A','R','S']},
  {'type':'not_contains_multiple','val':['A','S','T']},
  {'type':'not_contains_multiple','val':['A','T','S','N']},
  {'type':'not_contains_multiple','val':['C','E','S']},
  {'type':'not_contains_multiple','val':['C','G','I']},
  {'type':'not_contains_multiple','val':['C','O','P']},
  {'type':'not_contains_multiple','val':['C','T','U']},
  {'type':'not_contains_multiple','val':['D','E','N']},
  {'type':'not_contains_multiple','val':['D','G','I']},
  {'type':'not_contains_multiple','val':['D','I','M']},
  {'type':'not_contains_multiple','val':['D','I','S']},
  {'type':'not_contains_multiple','val':['D','O','S']},
  {'type':'not_contains_multiple','val':['E','A','C']},
  {'type':'not_contains_multiple','val':['E','G','I']},
  {'type':'not_contains_multiple','val':['E','I','L']},
  {'type':'not_contains_multiple','val':['E','I','N']},
  {'type':'not_contains_multiple','val':['E','I','S']},
  {'type':'not_contains_multiple','val':['E','I','T']},
  {'type':'not_contains_multiple','val':['E','L','N']},
  {'type':'not_contains_multiple','val':['E','M','N']},
  {'type':'not_contains_multiple','val':['E','M','O']},
  {'type':'not_contains_multiple','val':['E','N','A']},
  {'type':'not_contains_multiple','val':['E','O','P']},
  {'type':'not_contains_multiple','val':['E','O','S']},
  {'type':'not_contains_multiple','val':['E','R','T']},
  {'type':'not_contains_multiple','val':['E','T','R']},
  {'type':'not_contains_multiple','val':['G','I','A']},
  {'type':'not_contains_multiple','val':['G','I','R']},
  {'type':'not_contains_multiple','val':['G','N','U']},
  {'type':'not_contains_multiple','val':['G','O','A']},
  {'type':'not_contains_multiple','val':['G','P','U']},
  {'type':'not_contains_multiple','val':['I','C','N','G']},
  {'type':'not_contains_multiple','val':['I','N','O']},
  {'type':'not_contains_multiple','val':['I','N','T']},
  {'type':'not_contains_multiple','val':['I','R','U']},
  {'type':'not_contains_multiple','val':['L','O','R']},
  {'type':'not_contains_multiple','val':['L','P','U']},
  {'type':'not_contains_multiple','val':['M','A','N','G','O']},
  {'type':'not_contains_multiple','val':['M','E','R','G']},
  {'type':'not_contains_multiple','val':['M','O','P']},
  {'type':'not_contains_multiple','val':['M','O','S']},
  {'type':'not_contains_multiple','val':['N','B','S']},
  {'type':'not_contains_multiple','val':['O','E','D','M']},
  {'type':'not_contains_multiple','val':['O','P','R']},
  {'type':'not_contains_multiple','val':['O','R','L']},
  {'type':'not_contains_multiple','val':['R','A','N']},
  {'type':'not_contains_multiple','val':['R','D','E']},
  {'type':'not_contains_multiple','val':['R','E','D']},
  {'type':'not_contains_multiple','val':['R','E','M']},
  {'type':'not_contains_multiple','val':['S','A','O','D']},
  {'type':'not_contains_multiple','val':['S','D','R','T']},
  {'type':'not_contains_multiple','val':['S','G','I','N']},
  {'type':'not_contains_multiple','val':['T','M','R','E']},
  {'type':'not_contains_multiple','val':['T','S','L','O']},
  {'type':'not_contains_multiple','val':['U','S','D']},
  {'type':'not_contains_multiple','val':['U','S','D','L','C','M']}
];

function getWgClueDesc(clue) {
  const isEn = lastLang === 'en';
  switch (clue.type) {
    case 'length': return isEn ? `${clue.val}<br>Letters` : `${clue.val}<br>Huruf`;
    case 'length_range': return isEn ? `${clue.min}-${clue.max}<br>Letters` : `${clue.min}-${clue.max}<br>Huruf`;
    case 'length_max': return isEn ? `Max ${clue.val}<br>Letters` : `Maks ${clue.val}<br>Huruf`;
    case 'length_min': return isEn ? `Min ${clue.val}<br>Letters` : `Min ${clue.val}<br>Huruf`;
    case 'length_either': return isEn ? `${clue.vals.join(' or ')}<br>Letters` : `${clue.vals.join(' atau ')}<br>Huruf`;
    case 'contains': return isEn ? `Contains<br>${clue.val}` : `Ada<br>${clue.val}`;
    case 'contains_multiple': return isEn ? `Contains<br>${clue.val.join(' & ')}` : `Ada<br>${clue.val.join(' & ')}`;
    case 'not_contains': return isEn ? `No<br>${clue.val}` : `Tanpa<br>${clue.val}`;
    case 'not_contains_multiple': return isEn ? `No<br>${clue.val.join(', ')}` : `Tanpa<br>${clue.val.join(', ')}`;
    case 'starts_with': return isEn ? `Starts<br>${clue.val}` : `Awalan<br>${clue.val}`;
    case 'ends_with': return isEn ? `Ends<br>${clue.val}` : `Akhiran<br>${clue.val}`;
    case 'starts_vowel': return isEn ? `Starts w/<br>Vowel` : `Awalan<br>Vokal`;
    case 'ends_consonant': return isEn ? `Ends w/<br>Consonant` : `Akhiran<br>Konsonan`;
    case 'min_vowels': return isEn ? `Min ${clue.val}<br>Vowels` : `Min ${clue.val}<br>Vokal`;
    case 'double_letter': return isEn ? `Double<br>Letter` : `Huruf<br>Ganda`;
    case 'multiple_letter': return isEn ? `Multiple<br>${clue.val}'s` : `Lebih dari<br>Satu ${clue.val}`;
    case 'no_repeat_letter': return isEn ? `No Repeat<br>Letters` : `Tanpa Huruf<br>Berulang`;
    default: return '';
  }
}

let wgAllWordsCache = null;

function getValidWordsForWgCell(rowClue, colClue) {
  let valid = [];
  if (!wgAllWordsCache) {
    wgAllWordsCache = [];
    [3, 4, 5, 6, 7, 8].forEach(len => {
      if (allTargetWords[len]) wgAllWordsCache.push(...allTargetWords[len]);
    });
    fullValidDictionary.forEach(w => {
      if (w.length >= 9 && w.length <= 15) {
        wgAllWordsCache.push(w);
      }
    });
  }
  
  for (const w of wgAllWordsCache) {
    if (checkWgClue(w, rowClue) && checkWgClue(w, colClue)) {
      valid.push(w);
    }
  }
  return valid;
}

function checkWgClue(word, clue) {
  if (clue.type === 'length') return word.length === clue.val;
  if (clue.type === 'length_range') return word.length >= clue.min && word.length <= clue.max;
  if (clue.type === 'length_max') return word.length <= clue.val;
  if (clue.type === 'length_min') return word.length >= clue.val;
  if (clue.type === 'length_either') return clue.vals.includes(word.length);
  if (clue.type === 'contains') return word.includes(clue.val);
  if (clue.type === 'contains_multiple') return clue.val.every(letter => word.includes(letter));
  if (clue.type === 'not_contains') return !word.includes(clue.val);
  if (clue.type === 'not_contains_multiple') return clue.val.every(letter => !word.includes(letter));
  if (clue.type === 'starts_with') return word.startsWith(clue.val);
  if (clue.type === 'ends_with') return word.endsWith(clue.val);
  if (clue.type === 'starts_vowel') return /^[AEIOU]/.test(word);
  if (clue.type === 'ends_consonant') return /[^AEIOU]$/.test(word);
  if (clue.type === 'min_vowels') return (word.match(/[AEIOU]/g) || []).length >= clue.val;
  if (clue.type === 'double_letter') return /(.)\1/.test(word);
  if (clue.type === 'multiple_letter') return (word.match(new RegExp(clue.val, 'g')) || []).length >= 2;
  if (clue.type === 'no_repeat_letter') return new Set(word).size === word.length;
  return false;
}

// Memastikan papan Word Grid 3x3 100% solvable (memiliki 9 kata unik yang berbeda secara simultan)
function canSolveWordGrid(dictCache) {
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const list = dictCache[`${r}-${c}`];
      if (!list || list.length === 0) return false;
      cells.push({ key: `${r}-${c}`, words: list });
    }
  }
  // Sort cells dengan kata valid paling sedikit lebih dulu (MRV heuristic)
  cells.sort((a, b) => a.words.length - b.words.length);

  const used = new Set();
  function backtrack(idx) {
    if (idx === cells.length) return true;
    const cell = cells[idx];
    for (const w of cell.words) {
      if (!used.has(w)) {
        used.add(w);
        if (backtrack(idx + 1)) return true;
        used.delete(w);
      }
    }
    return false;
  }
  return backtrack(0);
}

// Memilih target word hint yang belum terpakai di grid maupun di hint kotak lain
function getWgCellHintTargetWord(r, c) {
  const validWords = wgDictionaryCache[`${r}-${c}`];
  if (!validWords || validWords.length === 0) return null;

  const usedWords = new Set();
  for (let ro = 0; ro < 3; ro++) {
    for (let co = 0; co < 3; co++) {
      if (wgGrid[ro][co]) usedWords.add(wgGrid[ro][co].word);
      const otherKey = `${ro}-${co}`;
      if (otherKey !== `${r}-${c}` && wgHints[otherKey] && wgHints[otherKey].targetWord) {
        usedWords.add(wgHints[otherKey].targetWord);
      }
    }
  }

  const availableWords = validWords.filter(w => !usedWords.has(w));
  const candidates = availableWords.length > 0 ? availableWords : validWords;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function generateWordGridBoard() {
  wgAllWordsCache = null;
  let attempts = 0;
  let validBoardFound = false;
  
  while (!validBoardFound && attempts < 200) {
    attempts++;
    wgCluesRow = [];
    wgCluesCol = [];
    
    const isEn = lastLang === 'en';
    let easyPool = isEn ? [...WG_CLUE_EASY_EN] : [...WG_CLUE_EASY];
    let mediumPool = isEn ? [...WG_CLUE_MEDIUM_EN] : [...WG_CLUE_MEDIUM];
    let hardPool = isEn ? [...WG_CLUE_HARD_EN] : [...WG_CLUE_HARD];
    shuffleArray(easyPool);
    shuffleArray(mediumPool);
    shuffleArray(hardPool);
    
    let selectedClues = [];
    if (wgDifficulty === 'hard') {
      selectedClues.push(mediumPool.pop(), mediumPool.pop(), mediumPool.pop());
      selectedClues.push(hardPool.pop(), hardPool.pop(), hardPool.pop());
    } else if (wgDifficulty === 'mixed') {
      selectedClues.push(easyPool.pop(), easyPool.pop());
      selectedClues.push(mediumPool.pop(), mediumPool.pop());
      selectedClues.push(hardPool.pop(), hardPool.pop());
    } else if (wgDifficulty === 'medium') {
      selectedClues.push(easyPool.pop(), easyPool.pop(), easyPool.pop(), easyPool.pop());
      selectedClues.push(mediumPool.pop(), mediumPool.pop());
    } else {
      selectedClues.push(easyPool.pop(), easyPool.pop(), easyPool.pop(), easyPool.pop(), easyPool.pop(), easyPool.pop());
    }
    
    shuffleArray(selectedClues);
    for (let i=0; i<3; i++) wgCluesRow.push(selectedClues.pop());
    for (let i=0; i<3; i++) wgCluesCol.push(selectedClues.pop());
    
    let isValid = true;
    wgDictionaryCache = {};
    wgHints = {};
    for (let r=0; r<3; r++) {
      for (let c=0; c<3; c++) {
        const words = getValidWordsForWgCell(wgCluesRow[r], wgCluesCol[c]);
        // Setiap kotak wajib memiliki minimal 2 kata valid agar tidak buntu/terlalu sempit
        if (!words || words.length < 2) {
          isValid = false;
          break;
        }
        wgDictionaryCache[`${r}-${c}`] = words;
      }
      if (!isValid) break;
    }
    
    // Verifikasi matematis bahwa 9 kotak bisa diselesaikan dengan 9 kata unik berbeda
    if (isValid && !canSolveWordGrid(wgDictionaryCache)) {
      isValid = false;
    }
    
    if (isValid) validBoardFound = true;
  }
  
  wgGrid = [
    [null, null, null],
    [null, null, null],
    [null, null, null]
  ];
  
  renderWordGridBoard();
  resetWgHintTimer();
}

function renderWordGridBoard() {
  for (let i=0; i<3; i++) {
    document.getElementById(`wg-row-${i}`).innerHTML = wgCluesRow[i] ? getWgClueDesc(wgCluesRow[i]) : '';
    document.getElementById(`wg-col-${i}`).innerHTML = wgCluesCol[i] ? getWgClueDesc(wgCluesCol[i]) : '';
  }
  
  for (let r=0; r<3; r++) {
    for (let c=0; c<3; c++) {
      const cell = document.getElementById(`wg-cell-${r}-${c}`);
      const data = wgGrid[r][c];
      
      const rarityEl = cell.querySelector('.wg-rarity');
      const wordEl = cell.querySelector('.wg-word');
      const playerEl = cell.querySelector('.wg-player');
      
      cell.className = 'word-grid-cell word-grid-ans'; 
      wordEl.style.color = ''; // reset hint color
      
      if (data) {
        let dynSize = 18;
        let lSpace = 1;
        if (data.word.length >= 14) { dynSize = 8; lSpace = -0.5; }
        else if (data.word.length >= 12) { dynSize = 9.5; lSpace = 0; }
        else if (data.word.length >= 9) { dynSize = 11; lSpace = 0.5; }
        else if (data.word.length >= 7) { dynSize = 13; lSpace = 0.5; }
        else if (data.word.length === 6) { dynSize = 15; lSpace = 1; }
        
        wordEl.style.fontSize = `calc(${dynSize}px * var(--board-scale, 1))`;
        wordEl.style.letterSpacing = `${lSpace}px`;
        wordEl.textContent = data.word;
        playerEl.innerHTML = `
          <img class="wg-player-avatar" src="${data.profilePic || DEFAULT_VIEWER_AVATAR}">
          <span class="wg-player-name">${data.username}</span>
        `;
        rarityEl.style.display = 'block';
        
        cell.classList.add(data.rarityClass);
        if (data.breakdown) {
          rarityEl.innerHTML = `+${data.points} Pts<br><span style="font-size:0.45em;opacity:0.85;line-height:1.1;display:block;margin-top:2px;">${data.breakdown}</span>`;
          rarityEl.style.lineHeight = '1.2';
        } else {
          rarityEl.textContent = `${data.rarityName} (+${data.points})`;
        }
        rarityEl.style.background = 'rgba(0,0,0,0.7)';
      } else {
        let hintData = wgHints[`${r}-${c}`];
        if (hintData && hintData.targetWord) {
          let dynSize = 18;
          let lSpace = 1;
          if (hintData.targetWord.length >= 14) { dynSize = 8; lSpace = -0.5; }
          else if (hintData.targetWord.length >= 12) { dynSize = 9.5; lSpace = 0; }
          else if (hintData.targetWord.length >= 9) { dynSize = 11; lSpace = 0.5; }
          else if (hintData.targetWord.length >= 7) { dynSize = 13; lSpace = 0.5; }
          else if (hintData.targetWord.length === 6) { dynSize = 15; lSpace = 1; }
          
          wordEl.style.fontSize = `calc(${dynSize}px * var(--board-scale, 1))`;
          wordEl.style.letterSpacing = `${lSpace}px`;
        } else {
          wordEl.style.fontSize = ''; // reset font size
          wordEl.style.letterSpacing = ''; // reset letter spacing
        }
        
        wordEl.textContent = hintData ? hintData.currentHint : '';
        if (hintData) wordEl.style.color = '#ffd54f';
        
        playerEl.textContent = '';
        rarityEl.style.display = 'none';
      }

      // Hint click handler for Word Grid
      cell.style.cursor = 'pointer';
      cell.onclick = function() {
        if (currentGameMode !== 'wordgrid') return;
        if (wgGrid[r][c]) return; // already solved
        
        let hintData = wgHints[`${r}-${c}`];
        if (!hintData) {
          const targetWord = getWgCellHintTargetWord(r, c);
          if (!targetWord) return;
          hintData = { targetWord, currentHint: '' };
          wgHints[`${r}-${c}`] = hintData;
        }
        
        if (hintData.currentHint.length < hintData.targetWord.length) {
           hintData.currentHint += hintData.targetWord[hintData.currentHint.length];
           renderWordGridBoard();
           cell.style.transform = 'scale(1.05)';
           setTimeout(() => cell.style.transform = 'scale(1)', 200);
           if (window.playHostAudio) playHostAudio('click');
        }
      };
    }
  }
}

function checkWordGridGuess(word, username, profilePic) {
  if (isGameOver) return false;
  word = word.toUpperCase();
  
  // Validasi apakah kata ada di kamus lengkap
  if (!fullValidDictionary.has(word)) return false;
  
  for (let r=0; r<3; r++) {
    for (let c=0; c<3; c++) {
      if (wgGrid[r][c] && wgGrid[r][c].word === word) return false;
    }
  }
  
  let bestCell = null;
  let bestScore = -1;
  
  for (let r=0; r<3; r++) {
    for (let c=0; c<3; c++) {
      if (checkWgClue(word, wgCluesRow[r]) && checkWgClue(word, wgCluesCol[c])) {
        const existing = wgGrid[r][c];
        
        let basePoints = 1;
        let validCount = wgDictionaryCache[`${r}-${c}`]?.length || 0;
        let rarityClass = 'wg-rarity-common';
        let rarityName = 'COMMON';
        if (validCount <= 10) { basePoints = 15; rarityClass = 'wg-rarity-legendary'; rarityName = 'LEGENDARY'; }
        else if (validCount <= 50) { basePoints = 7; rarityClass = 'wg-rarity-epic'; rarityName = 'EPIC'; }
        else if (validCount <= 200) { basePoints = 3; rarityClass = 'wg-rarity-rare'; rarityName = 'RARE'; }
        
        let usageCount = wordUsageFreq[word] || 0;
        let usagePoints = 0;
        let usageName = 'Mainstream';
        if (usageCount === 0) { usagePoints = 10; usageName = 'First Time'; }
        else if (usageCount <= 3) { usagePoints = 5; usageName = 'Rarely Used'; }
        else if (usageCount <= 10) { usagePoints = 2; usageName = 'Sometimes Used'; }
        
        let lenPoints = 0;
        let len = word.length;
        if (len === 5) lenPoints = 1;
        else if (len === 6) lenPoints = 2;
        else if (len === 7) lenPoints = 4;
        else if (len === 8) lenPoints = 6;
        else if (len >= 9) lenPoints = 10;
        
        let obsPoints = 5;
        let obsName = 'Rare Word';
        if (allTargetWords[len] && allTargetWords[len].includes(word)) {
          obsPoints = 0;
          obsName = 'Common Word';
        }
        
        let totalPoints = basePoints + usagePoints + lenPoints + obsPoints;
        
        if (!existing) {
          if (totalPoints > bestScore) {
            bestScore = totalPoints;
            bestCell = { r, c, totalPoints, basePoints, rarityClass, rarityName, usagePoints, usageName, lenPoints, obsPoints, obsName, isTakeover: false };
          }
        } else if (isWgTakeoverMode) {
          if (totalPoints > existing.points) {
            if (totalPoints > bestScore) {
              bestScore = totalPoints;
              bestCell = { r, c, totalPoints, basePoints, rarityClass, rarityName, usagePoints, usageName, lenPoints, obsPoints, obsName, isTakeover: true };
            }
          }
        }
      }
    }
  }
  
  if (bestCell) {
    const { r, c, totalPoints, basePoints, rarityClass, rarityName, usagePoints, usageName, lenPoints, obsPoints, obsName, isTakeover } = bestCell;
    let finalRarityClass = 'wg-rarity-common';
    if (totalPoints >= 20) finalRarityClass = 'wg-rarity-legendary';
    else if (totalPoints >= 13) finalRarityClass = 'wg-rarity-epic';
    else if (totalPoints >= 6) finalRarityClass = 'wg-rarity-rare';
    
    let len = word.length;
    let finalBreakdown = `${rarityName}`;
    if (usagePoints > 0) finalBreakdown += ` | ${usageName}`;
    if (lenPoints > 0) finalBreakdown += ` | ${len} Letters`;
    if (obsPoints > 0) finalBreakdown += ` | ${obsName}`;
    if (isTakeover) finalBreakdown += ` (TAKEOVER)`;
    
    wgGrid[r][c] = { 
      word, 
      username, 
      profilePic, 
      points: totalPoints, 
      rarityClass: finalRarityClass,
      rarityName,
      breakdown: finalBreakdown 
    };
    
    // Update usage frequency
    wordUsageFreq[word] = (wordUsageFreq[word] || 0) + 1;
    try {
      localStorage.setItem('wordle_wordUsageStats', JSON.stringify(wordUsageFreq));
    } catch(e) {}
    
    // Bersihkan hint di kotak ini dan re-roll hint di kotak lain jika memakai kata yang baru tertebak
    delete wgHints[`${r}-${c}`];
    for (const k in wgHints) {
      if (wgHints[k] && wgHints[k].targetWord === word) {
        delete wgHints[k];
      }
    }
    
    renderWordGridBoard();
    triggerCellParticleEffect(r, c, totalPoints);
    if (window.sounds) window.sounds.playGreenChime();
    resetWgHintTimer();
    checkWordGridWin();
    return totalPoints; 
  }
  return false;
}

window.toggleWgTakeover = function(checked) {
  isWgTakeoverMode = checked;
  localStorage.setItem('wordle_wgTakeover', checked);
};

window.updateWgHintDelay = function(value) {
  wgHintDelay = parseInt(value);
  localStorage.setItem('wordle_wgHintDelay', wgHintDelay);
  const label = document.getElementById('wgHintDelayLabel');
  if (label) label.textContent = `${wgHintDelay} Detik`;
  resetWgHintTimer();
};

// Reset auto-hint timer for Word Grid
function resetWgHintTimer() {
  if (wgHintInterval) clearInterval(wgHintInterval);
  if (currentGameMode !== 'wordgrid' || isGameOver) return;
  wgHintInterval = setInterval(() => {
    triggerWgAutoHint();
  }, wgHintDelay * 1000);
}

// Trigger auto-hint for an unsolved cell
function triggerWgAutoHint() {
  if (currentGameMode !== 'wordgrid' || isGameOver) return;
  
  const unsolved = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (!wgGrid[r][c]) unsolved.push({ r, c });
    }
  }
  
  if (unsolved.length === 0) return;
  
  const targetCell = unsolved[Math.floor(Math.random() * unsolved.length)];
  const r = targetCell.r;
  const c = targetCell.c;
  const key = `${r}-${c}`;
  
  let hintData = wgHints[key];
  if (!hintData) {
    const targetWord = getWgCellHintTargetWord(r, c);
    if (!targetWord) return;
    hintData = { targetWord, currentHint: '' };
    wgHints[key] = hintData;
  }
  
  if (hintData.currentHint.length < hintData.targetWord.length) {
    hintData.currentHint += hintData.targetWord[hintData.currentHint.length];
    renderWordGridBoard();
    
    const cell = document.getElementById(`wg-cell-${r}-${c}`);
    if (cell) {
      cell.style.transform = 'scale(1.05)';
      setTimeout(() => cell.style.transform = 'scale(1)', 200);
    }
  }
}

// Particle explosion effect inside a grid cell
function triggerCellParticleEffect(row, col, score) {
  const cell = document.getElementById(`wg-cell-${row}-${col}`);
  if (!cell) return;
  
  const rect = cell.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  let count = 8;
  let colors = ['#2ecc71', '#3498db', '#ffffff'];
  
  if (score >= 20) {
    count = 35;
    colors = ['#f1c40f', '#f39c12', '#e67e22', '#ffffff', '#ffed4a'];
  } else if (score >= 13) {
    count = 22;
    colors = ['#9b59b6', '#8e44ad', '#ec4899', '#ffffff'];
  } else if (score >= 6) {
    count = 14;
    colors = ['#3498db', '#2980b9', '#1abc9c', '#ffffff'];
  }
  
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.position = 'fixed';
    p.style.pointerEvents = 'none';
    p.style.zIndex = '9999';
    p.style.backgroundColor = color;
    p.style.boxShadow = `0 0 8px ${color}`;
    p.style.borderRadius = '50%';
    
    // Set random sizing
    const size = (score >= 13 ? 6 : 4) + Math.random() * 4;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    
    p.style.left = `${centerX}px`;
    p.style.top = `${centerY}px`;
    
    const angle = Math.random() * Math.PI * 2;
    const velocity = 30 + Math.random() * (score >= 13 ? 90 : 50);
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity;
    
    document.body.appendChild(p);
    
    p.animate([
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
    ], {
      duration: 600 + Math.random() * 600,
      easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
    }).onfinish = () => p.remove();
  }
}

function triggerConfetti() {
  const colors = ['#fe2c55', '#25f4ee', '#16a34a', '#f59e0b', '#ffd54f', '#c6aa24', '#ffffff'];
  // Anti-stutter: 100 elemen sekaligus terlalu berat untuk OBS/HP. 45 sudah cukup meriah.
  const count = isLowPowerMode ? 15 : 45;
  const frag = document.createDocumentFragment();
  const pieces = [];
  let maxDuration = 0;
  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    
    // Spread in a circle
    const angle = Math.random() * Math.PI * 2;
    const velocity = 150 + Math.random() * 400; 
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity + (Math.random() * 200);
    const duration = 1 + Math.random();
    if (duration > maxDuration) maxDuration = duration;
    
    // Satu kali tulis style (cssText) agar tidak memicu banyak style recalc
    confetti.style.cssText =
      `background-color:${colors[Math.floor(Math.random() * colors.length)]};` +
      `--tx:${tx}px;--ty:${ty}px;animation-duration:${duration}s;` +
      (Math.random() > 0.5 ? 'border-radius:50%;' : '');
    
    confetti.addEventListener('animationend', () => confetti.remove(), { once: true });
    frag.appendChild(confetti);
    pieces.push(confetti);
  }
  // Satu kali insert ke DOM (1 reflow, bukan 100)
  document.body.appendChild(frag);
  // Fallback cleanup jika animationend tidak terpicu (tab background, dsb.)
  setTimeout(() => {
    pieces.forEach(el => { if (el.isConnected) el.remove(); });
  }, maxDuration * 1000 + 300);
}

function checkWordGridWin() {
  let allFilled = true;
  for (let r=0; r<3; r++) {
    for (let c=0; c<3; c++) {
      if (!wgGrid[r][c]) allFilled = false;
    }
  }
  
  if (allFilled) {
    isGameOver = true;
    setTimeout(() => {
      triggerConfetti();
      showWordGridWinOverlay();
    }, 1000);
  }
}

function showWordGridWinOverlay() {
  const overlay = document.getElementById('multiWinOverlay');
  const list = document.getElementById('multiWinList');
  const title = document.getElementById('multiWinTitle');
  
  title.textContent = 'LEADERBOARD WORD GRID';
  list.innerHTML = '';
  
  const scores = {};
  for (let r=0; r<3; r++) {
    for (let c=0; c<3; c++) {
      const solver = wgGrid[r][c];
      if (solver) {
        if (!scores[solver.username]) {
          scores[solver.username] = {
            username: solver.username,
            profilePic: solver.profilePic,
            points: 0,
            words: []
          };
        }
        scores[solver.username].points += (solver.points || 10);
        scores[solver.username].words.push(`${solver.word}`);
      }
    }
  }
  
  const sortedPlayers = Object.values(scores).sort((a, b) => b.points - a.points);
  
  let delay = 0;
  sortedPlayers.forEach((player, index) => {
    setTimeout(() => {
      const item = document.createElement('div');
      item.className = 'multi-win-item' + (index === 0 ? ' mvp' : '');
      
      let avHTML = `<div class="multi-win-letter">${player.username.charAt(0).toUpperCase()}</div>`;
      if (player.profilePic) {
         avHTML = `<img src="${player.profilePic}" alt="Avatar" class="multi-win-avatar" crossorigin="anonymous" referrerpolicy="no-referrer" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="multi-win-letter" style="display:none;">${player.username.charAt(0).toUpperCase()}</div>`;
      }
      
      let rankText = index === 0 ? 'MVP' : `#${index + 1}`;
      let rankColor = index === 0 ? '#ffd700' : (index === 1 ? '#c0c0c0' : (index === 2 ? '#cd7f32' : '#ffffff'));
      
      // Truncate words list to keep it compact
      let wordsDisplay = player.words.slice(0, 3).join(', ');
      if (player.words.length > 3) {
        wordsDisplay += `, dan ${player.words.length - 3} lainnya`;
      }
      
      item.innerHTML = `
        <div style="font-weight:900; color:${rankColor}; width: 50px; text-align:center; flex-shrink: 0; font-size: 14px;">${rankText}</div>
        <div class="multi-win-avatar-wrap">
          ${avHTML}
        </div>
        <div class="multi-win-details" style="flex: 1; padding: 0 10px; min-width: 0;">
          <div class="multi-win-name" style="font-size: 15px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #fff;">${player.username}</div>
          <div class="multi-win-word" style="font-size: 11px; color: #bbb; margin-top: 2px; line-height: 1.3;">Menjawab: ${wordsDisplay}</div>
        </div>
        <div class="multi-win-pts" style="font-size: 18px; color: #ffd700; font-weight: 900; flex-shrink: 0; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">+${player.points}</div>
      `;
      list.appendChild(item);
      item.style.animation = 'slideInRight 0.3s ease-out forwards';
    }, delay);
    delay += 300;
  });
  
  // Gunakan fungsi bawaan untuk transisi menang (mengurus Like, timer otomatis, dan audio)
  setTimeout(() => {
    triggerWinTransition(7000, true);
  }, delay + 1000);
}
