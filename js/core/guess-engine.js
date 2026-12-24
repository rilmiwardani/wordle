// Queue system for high-volume chat
let guessQueue = [];

// Deduplication: mencegah user kirim kata yang sama lebih dari sekali per ronde
let userGuessDedup = new Set(); // key: "userId:KATA"
let joinGuessUsersDedup = new Set(); // key: userId
let lastJoinGuessTime = 0;

function getFarWordFromTarget() {
  if (currentGameMode === 'squareword') return null;
  if (!VALID_WORDS || VALID_WORDS.length === 0 || !currentWord) return null;
  const targetChars = new Set(currentWord.split(''));
  
  // 1. Cari kata dengan 0 huruf overlap dengan target
  const zeroOverlap = VALID_WORDS.filter(w => w.length === WORD_LENGTH && w !== currentWord && ![...w].some(c => targetChars.has(c)));
  if (zeroOverlap.length > 0) {
    return zeroOverlap[Math.floor(Math.random() * zeroOverlap.length)];
  }
  
  // 2. Jika tidak ada 0 overlap, cari dengan overlap minimal
  let bestWords = [];
  let minOverlap = 99;
  for (let w of VALID_WORDS) {
    if (w.length !== WORD_LENGTH || w === currentWord) continue;
    let overlap = 0;
    for (let c of w) {
      if (targetChars.has(c)) overlap++;
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestWords = [w];
    } else if (overlap === minOverlap) {
      bestWords.push(w);
    }
  }
  if (bestWords.length > 0) {
    return bestWords[Math.floor(Math.random() * bestWords.length)];
  }
  return null;
}

function handleAutoGuessOnJoin(memberData) {
  if (isGameOver || !window.autoGuessOnJoin) return;
  
  const userId = memberData.uniqueId || memberData.nickname || 'anon_joiner';
  if (joinGuessUsersDedup.has(userId)) return; // 1x auto-jawab saat join per ronde
  
  // Throttle agar tidak spam jika banyak joiner sekaligus (min interval 2.5 detik)
  const now = Date.now();
  if (now - lastJoinGuessTime < 2500) return;
  
  const farWord = getFarWordFromTarget();
  if (!farWord) return;
  
  lastJoinGuessTime = now;
  joinGuessUsersDedup.add(userId);
  
  const simulatedData = {
    nickname: memberData.nickname || memberData.uniqueId || 'Viewer',
    uniqueId: memberData.uniqueId || 'viewer',
    profilePictureUrl: memberData.profilePictureUrl || DEFAULT_VIEWER_AVATAR,
    comment: farWord,
    followRole: memberData.followRole || 0,
    isFollower: memberData.isFollower || false
  };

  handleChatGuess(simulatedData);
}

// Handle Guesses from Chat
function handleChatGuess(data, optionalUserData) {
  if (typeof data === 'string') {
    data = Object.assign({ comment: data }, optionalUserData || {});
  }
  if (!data || !data.comment) return;
  const rawMsg = data.comment.trim().toLowerCase();
  
  // Rank Command (selalu aktif kapan pun)
  if (rawMsg === '!myrank' || rawMsg === '!rank') {
    handleMyRank(data);
    return;
  }

  // Khusus Mode Sambung Kata: langsung proses tanpa terhalang filter Wordle / isGameOver / batas huruf
  if (currentGameMode === 'sambungkata') {
    processSambungKataGuess(data.comment, data);
    return;
  }

  // Khusus Mode Word Clash: langsung proses chat penonton (JOIN / jawaban kata unik)
  if (currentGameMode === 'wordclash') {
    if (typeof processWordClashChat === 'function') processWordClashChat(data.comment, data);
    return;
  }

  const isCurrentOver = (currentGameMode === 'antiwordle') ? antiwordleIsGameOver : ((currentGameMode === 'betweenle') ? betweenleIsGameOver : ((currentGameMode === 'cascadle') ? cascadleIsGameOver : ((currentGameMode === 'wanderwords') ? wanderWordsIsGameOver : ((currentGameMode === 'wordpyramid') ? wordPyramidIsGameOver : isGameOver))));
  if (isCurrentOver) return;

  // Buang @mention balasan di awal & hapus semua karakter selain huruf A-Z untuk bypass filter TikTok
  const msg = String(data.comment || '').trim().replace(/^(?:@\S+\s+)+/, '').toUpperCase().replace(/[^A-Z]/g, '');
  
  let isAllowedLength = (msg.length === WORD_LENGTH);
  if (currentGameMode === 'wordladder') {
    isAllowedLength = (msg.length === (wordLadderStartWord ? wordLadderStartWord.length : 4));
  } else if (currentGameMode === 'wordtango') {
    isAllowedLength = (msg.length >= 3 && msg.length <= 6);
  } else if (currentGameMode === 'wordgrid') {
    isAllowedLength = (msg.length >= 3);
  } else if (currentGameMode === 'betweenle') {
    isAllowedLength = (msg.length === betweenleLetterLength);
  } else if (currentGameMode === 'cascadle') {
    isAllowedLength = (msg.length === cascadleCurrentLevel);
  } else if (currentGameMode === 'wanderwords') {
    const targetClean = (wanderWordsCurrentPuzzle && wanderWordsCurrentPuzzle.cleanAnswer) ? wanderWordsCurrentPuzzle.cleanAnswer : '';
    // Hanya proses tebakan jika panjang huruf sama dengan target kata atau jawaban persis (abaikan obrolan santai penonton)
    isAllowedLength = Boolean(targetClean ? (msg.length === targetClean.length || msg === targetClean) : (msg.length >= 4));
  } else if (currentGameMode === 'wordcluster') {
    isAllowedLength = (msg.length >= 2);
  } else if (currentGameMode === 'wordmatch') {
    isAllowedLength = (msg.length >= 2);
  } else if (currentGameMode === 'wordpyramid') {
    isAllowedLength = (msg.length === wordPyramidCurrentLevel);
  } else if (currentGameMode === 'antiwordle') {
    isAllowedLength = (msg.length === antiwordleLetterLength);
  } else if (currentGameMode === 'shuntle') {
    isAllowedLength = (msg.length >= 4 && msg.length <= 7);
    const leadingDots = (data.comment || '').trim().match(/^[._]+/);
    data._shuntleOffset = leadingDots ? leadingDots[0].length : null;
  }

  if (isAllowedLength) {
    const userId = data.uniqueId || data.nickname || 'anon';
    const isHost = (userId === 'host' || userId === 'host_offline' || (typeof userId === 'string' && userId.toLowerCase().includes('host')));
    const uIdLower = (data.uniqueId || '').toLowerCase();
    const nickLower = (data.nickname || '').toLowerCase();
    const uIdStr = (data.userId || '').toString();

    const isCachedFollower = Boolean(
      (uIdLower && knownFollowers.has(uIdLower)) ||
      (nickLower && knownFollowers.has(nickLower)) ||
      (uIdStr && knownFollowers.has(uIdStr))
    );

    const isFollower = Boolean(
      data.isFollower ||
      data.isFollowerOfAnchor ||
      data.userIdentity?.isFollowerOfAnchor ||
      data.userIdentity?.isMutualFollowingWithAnchor ||
      data.followRole === 1 ||
      data.followRole === 2 ||
      data.isModerator ||
      data.isSubscriber ||
      (data.teamMemberLevel && data.teamMemberLevel > 0) ||
      isHost ||
      isCachedFollower
    );

    if (isFollower) {
      if (uIdLower) knownFollowers.add(uIdLower);
      if (nickLower) knownFollowers.add(nickLower);
      if (uIdStr) knownFollowers.add(uIdStr);
    }

    // Follower-only filter for word guesses
    if (isFollowerOnlyGuess && !isFollower) {
      console.log(`[Follower Filter] Tebakan "${msg}" dari @${userId} diabaikan karena belum follow (isFollower: ${isFollower}, followRole: ${data.followRole}).`);
      return;
    }

    // Untuk Wander Words & Word Cluster: proses instan langsung real-time tanpa antrean buatan
    if (currentGameMode === 'wanderwords') {
      processWanderWordsGuess(msg, data);
      return;
    }
    if (currentGameMode === 'wordcluster') {
      processWordClusterGuess(msg, data);
      return;
    }
    if (currentGameMode === 'wordmatch') {
      processWordMatchGuess(msg, data);
      return;
    }
    if (currentGameMode === 'wordpyramid') {
      processWordPyramidGuess(msg, data);
      return;
    }
    if (currentGameMode === 'antiwordle') {
      processAntiwordleGuess(msg, data);
      return;
    }

    // Deduplikasi dan pra-validasi cerdas untuk Betweenle agar antrean tidak tersumbat
    if (currentGameMode === 'betweenle') {
      if (!isHost) {
        // Abaikan kata duplikat yang sudah pernah dievaluasi di ronde ini
        if (typeof betweenleGuessedWords !== 'undefined' && betweenleGuessedWords.has(msg)) return;
        const dedupKey = `${userId}:${msg}`;
        if (userGuessDedup.has(dedupKey)) return;
        userGuessDedup.add(dedupKey);

        // Pra-validasi kamus: abaikan obrolan/typo penonton non-baku sebelum masuk queue
        if (typeof getBetweenleWordIndex === 'function') {
          const wordIdx = getBetweenleWordIndex(msg, betweenleLetterLength);
          if (wordIdx === -1) return; // Drop chat typo penonton agar queue tidak penuh
        }
      }
    } else if (currentGameMode === 'squareword') {
      if (!isHost) {
        const dedupKey = `${userId}:${msg}`;
        if (userGuessDedup.has(dedupKey)) return; // skip duplikat user
        userGuessDedup.add(dedupKey);

        // Pra-validasi kamus global (bila OFF izinkan kata bebas non-spam)
        if (!isAllowedByGlobalDict(msg, 5)) return;

        // Jika kata sudah pernah dievaluasi di ronde ini & antrean sedang ramai, skip agar stream responsif
        if (squarewordGuesses && squarewordGuesses.includes(msg) && guessQueue.length >= 2) return;
      }
    } else if (currentGameMode === 'shuntle') {
      if (!isHost) {
        if (msg.length < 4 || msg.length > 7) return;
        const dedupKey = `${userId}:${msg}:${data._shuntleOffset || 0}`;
        if (userGuessDedup.has(dedupKey)) return;
        userGuessDedup.add(dedupKey);

        const len = msg.length;
        if (!isAllowedByGlobalDict(msg, len)) return;
        if (msg.length === 7 && guesses && guesses.includes(msg)) return;
      }
    } else if (currentGameMode === 'wordle' || currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit' || currentGameMode === 'absurdle' || currentGameMode === 'xordle' || currentGameMode === 'warmle' || currentGameMode === 'symble' || currentGameMode === 'fibble') {
      if (!isHost) {
        if (msg.length !== WORD_LENGTH) return;

        const dedupKey = `${userId}:${msg}`;
        if (userGuessDedup.has(dedupKey)) return; // skip duplikat user
        userGuessDedup.add(dedupKey);

        if (currentGameMode === 'colorfit') {
          if (!/^[RGBYPO]+$/.test(msg)) return;
        } else {
          // Pra-validasi kamus global (bila OFF izinkan kata bebas/gaul non-spam)
          if (!isAllowedByGlobalDict(msg, WORD_LENGTH)) return;

          // Abaikan jika kata sudah ditebak di ronde ini
          if (guesses && guesses.includes(msg)) return;
        }
      }
    } else if (currentGameMode !== 'cascadle') {
      const dedupKey = `${userId}:${msg}`;
      if (userGuessDedup.has(dedupKey)) return; // skip duplikat
      userGuessDedup.add(dedupKey);
    }

    if (guessQueue.length < 50) {
      // Cek cooldown anti-dominasi (diam-diam — user tidak diberitahu)
      const cdUserId = data.uniqueId || data.nickname || 'anon';
      const cdIsHost = (cdUserId === 'host' || cdUserId === 'host_offline' || (typeof cdUserId === 'string' && cdUserId.toLowerCase().includes('host')));
      if (!cdIsHost && getWinCooldownRemaining(cdUserId) > 0) return; // silently drop

      guessQueue.push({ guessWord: msg, userData: data });
      processQueue();
    }
  }
}

async function processQueue() {
  const isCurrentOver = (currentGameMode === 'betweenle') ? betweenleIsGameOver : ((currentGameMode === 'cascadle') ? cascadleIsGameOver : ((currentGameMode === 'wanderwords') ? wanderWordsIsGameOver : isGameOver));
  if (isProcessing || guessQueue.length === 0 || isCurrentOver) return;
  isProcessing = true;
  
  const queueLen = guessQueue.length;
  const { guessWord, userData } = guessQueue.shift();

  try {
    if (currentGameMode === 'squareword') {
      await processSquarewordGuess(guessWord, userData);
    } else {
      processGuess(guessWord, userData, queueLen);
    }
  } catch (err) {
    console.error('Error processing guess:', err);
  }
  
  isProcessing = false;
  if (guessQueue.length > 0 && !isCurrentOver) {
    let nextDelay = 10;
    if (isGameAnimationsEnabled && currentGameMode !== 'squareword' && currentGameMode !== 'wanderwords') {
      if (guessQueue.length <= 1) {
        nextDelay = 50; // Responsif & real-time (turun dari 280ms)
      } else if (guessQueue.length <= 3) {
        nextDelay = 20; // Cepat (turun dari 100ms)
      } else {
        nextDelay = 5;  // Instan saat ramai
      }
    } else {
      nextDelay = 5;
    }
    setTimeout(processQueue, nextDelay);
  }
}

function showFloatingPoints(points, targetElementId) {
  const target = document.getElementById(targetElementId);
  if (!target) return;
  
  const floater = document.createElement('div');
  floater.className = 'floating-points';
  floater.textContent = `+${points}`;
  document.body.appendChild(floater);
  
  const rect = target.getBoundingClientRect();
  floater.style.left = `${rect.left + (rect.width / 2)}px`;
  floater.style.top = `${rect.top}px`;
  
  setTimeout(() => floater.remove(), 2600);
}

let lastInvalidTime = 0;



// Keep track of guessed words for the feed in Word Tango
let tangoGuessedWords = new Set();

// Function to add a guess to the Word Tango live feed
function addTangoGuessToFeed(word, userData, isCorrect) {
  const feed = document.getElementById('tangoGuessFeed');
  if (!feed) return;
  
  const upperWord = word.toUpperCase();
  // If already guessed and it's wrong, we can skip adding it again to prevent spamming the history
  if (!isCorrect && tangoGuessedWords.has(upperWord)) return;
  tangoGuessedWords.add(upperWord);
  
  const item = document.createElement('div');
  item.className = `tango-guess-item ${isCorrect ? 'correct' : 'wrong'}`;
  
  const avatar = document.createElement('img');
  avatar.className = 'tango-guess-avatar';
  applyAvatarToImg(avatar, userData);
  
  const wordSpan = document.createElement('span');
  wordSpan.className = 'tango-guess-word';
  wordSpan.textContent = upperWord;
  
  const icon = document.createElement('span');
  icon.className = 'tango-guess-icon';
  icon.textContent = isCorrect ? '✅' : '❌';
  
  item.appendChild(avatar);
  item.appendChild(wordSpan);
  item.appendChild(icon);
  
  feed.appendChild(item);
  
  // Maintain max 3 visible items, sliding out the oldest
  const activeItems = Array.from(feed.children).filter(child => !child.classList.contains('slide-out'));
  if (activeItems.length > 3) {
    const oldest = activeItems[0];
    oldest.classList.add('slide-out');
    setTimeout(() => {
      if (oldest.parentNode) oldest.remove();
    }, 300);
  }
}

// Process a valid guess — optimized: adaptive pacing & smooth flip
function processGuess(guessWord, userData, queueLen = 0) {
  const isStarterGuess = !!(userData && (userData.isStarter || userData.uniqueId === 'system'));

  if (isBadWordsFilterOn && !isStarterGuess) {
    const isTarget = (currentWord && guessWord === currentWord) || 
                     (typeof betweenleSecretWord !== 'undefined' && guessWord === betweenleSecretWord);
    if (!isTarget) {
      for (const bad of STOPWORDS) {
        if (guessWord === bad || (bad.length >= 5 && guessWord.includes(bad))) {
          console.log(`[Bad Word Filter] Rejected guess: ${guessWord}`);
          return; // Reject silently from the board
        }
      }
    }
  }

  if (currentGameMode === 'betweenle') {
    processBetweenleGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'cascadle') {
    processCascadleGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wanderwords') {
    processWanderWordsGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wordcluster') {
    processWordClusterGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wordmatch') {
    processWordMatchGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wordpyramid') {
    processWordPyramidGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'sambungkata') {
    processSambungKataGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wordclash') {
    if (typeof processWordClashChat === 'function') processWordClashChat(guessWord, userData);
    return;
  }

  if (currentGameMode === 'pointrush') {
    if (typeof processPointRushGuess === 'function') processPointRushGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'squareword') {
    processSquarewordGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'wordladder') {
    processWordLadderGuess(guessWord, userData);
    return;
  }

  if (currentGameMode === 'shuntle') {
    processShuntleGuess(guessWord, userData, queueLen);
    return;
  }

  if (currentGameMode === 'wordgrid') {
    const pointsWon = checkWordGridGuess(guessWord, userData.nickname || userData.uniqueId, userData.profilePictureUrl);
    if (pointsWon) {
      addPoints(userData, pointsWon);
    }
    return;
  }

  if (currentGameMode === 'wordtango') {
    let isValidWord = isAllowedByGlobalDict(guessWord, guessWord.length);
    if (!isValidWord) return;

    let matchedIndex = -1;
    let matchedPatternIndex = -1;

    for (let i = 0; i < 4; i++) {
      const t = wordTangoTargets[i];
      if (t && !t.solved) {
        if (t.word === guessWord) {
          matchedIndex = i;
          break;
        }
        
        // Check if guess matches the revealed pattern
        if (guessWord.length === t.length) {
          let fitsPattern = true;
          for (let j = 0; j < t.length; j++) {
             if (!t.missingIndices.includes(j)) {
                if (guessWord[j] !== t.word[j]) {
                   fitsPattern = false;
                   break;
                }
             }
          }
          if (fitsPattern) {
             matchedPatternIndex = i;
          }
        }
      }
    }

    if (matchedIndex === -1) {
      // If it doesn't match the exact target, but matches a pattern, add to feed as wrong
      if (matchedPatternIndex !== -1) {
        addTangoGuessToFeed(guessWord, userData, false);
      }
      return;
    }

    // Add correct guess to the feed
    addTangoGuessToFeed(guessWord, userData, true);

    const target = wordTangoTargets[matchedIndex];
    target.solved = true;
    target.solver = userData;
    const pts = target.points || 15;
    addPoints(userData, pts);
    recordWin(userData && (userData.uniqueId || userData.nickname));

    const row = document.getElementById(`tango-row-${matchedIndex}`);
    if (row) {
      row.classList.add('solved');
      const avatar = row.querySelector('.guesser-avatar');
      if (avatar) {
        applyAvatarToImg(avatar, userData);
        avatar.style.display = '';
        avatar.classList.add('show');
        applyGuesserStreakVisual(row, avatar, userData);
        showFloatingPoints(pts, avatar.id);
      }

      const tiles = row.querySelectorAll('.tile');
      for (let j = 0; j < target.length; j++) {
        const tile = tiles[j];
        if (tile) {
          tile.textContent = target.word[j];
          tile.className = 'tile correct';
          tile.style.transform = 'scale(1.15)';
          setTimeout(() => tile.style.transform = '', 200);
        }
      }
    }

    for (const idx of target.missingIndices) {
      const letter = target.word[idx];
      const poolItem = wordTangoPool.find(item => !item.used && item.char === letter);
      if (poolItem) {
        poolItem.used = true;
      }
    }
    renderTangoPool();

    if (window.playHostAudio) playHostAudio('correct');

    if (wordTangoTargets.every(t => t.solved)) {
      isGameOver = true;

      const solverScores = {};
      wordTangoTargets.forEach(t => {
        if (t.solver && t.solver.uniqueId) {
          if (!solverScores[t.solver.uniqueId]) {
            solverScores[t.solver.uniqueId] = { score: 0, words: 0, data: t.solver };
          }
          solverScores[t.solver.uniqueId].score += (t.points || 15);
          solverScores[t.solver.uniqueId].words++;
        }
      });

      let maxScore = 0;
      Object.values(solverScores).forEach(s => {
        if (s.score > maxScore) maxScore = s.score;
      });

      let mvpData = userData;
      if (userData && userData.uniqueId && solverScores[userData.uniqueId] && solverScores[userData.uniqueId].score === maxScore) {
        mvpData = userData;
      } else {
        const mvp = Object.values(solverScores).find(s => s.score === maxScore);
        if (mvp) mvpData = mvp.data;
      }

      setTimeout(() => {
        const multiWinList = document.getElementById('multiWinList');
        if (multiWinList) {
          multiWinList.innerHTML = '';
          wordTangoTargets.forEach((t) => {
            const solverData = t.solver || { nickname: 'Unknown', profilePictureUrl: DEFAULT_VIEWER_AVATAR };
            const isMvp = (mvpData && solverData.uniqueId === mvpData.uniqueId);
            
            const item = document.createElement('div');
            item.className = `multi-win-item ${isMvp ? 'mvp' : ''}`;
            item.innerHTML = `
              <img class="multi-win-avatar" src="${solverData.profilePictureUrl || DEFAULT_VIEWER_AVATAR}" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="Avatar">
              <div class="multi-win-info">
                <div class="multi-win-name">${solverData.nickname || 'Unknown'}</div>
                <div class="multi-win-word">${t.word}</div>
              </div>
              <div class="multi-win-points">+${t.points || 15}</div>
            `;
            multiWinList.appendChild(item);
          });
        }
        triggerWinTransition(5000, true);
      }, 2200);
    }
    return;
  }

  let isValidWord = (guessWord === currentWord) || isAllowedByGlobalDict(guessWord, WORD_LENGTH);
  if (currentGameMode === 'colorfit') {
    isValidWord = /^[RGBYPO]+$/.test(guessWord) && guessWord.length === WORD_LENGTH;
  }
  if (isStarterGuess) {
    isValidWord = (guessWord.length === WORD_LENGTH);
  }

  if (currentGameMode === 'fillblanks') {
    if (!isValidWord) return;
    
    let matchedIndex = -1;
    let isCorrectTarget = false;
    
    // Exact match target
    for (let i = 0; i < 6; i++) {
      if (fillBlanksTargets[i] && !fillBlanksTargets[i].solved && fillBlanksTargets[i].word === guessWord) {
        matchedIndex = i;
        isCorrectTarget = true;
        break;
      }
    }
    
    // If not exact target, check pattern match for invalid display
    if (matchedIndex === -1) {
      for (let i = 0; i < 6; i++) {
        const target = fillBlanksTargets[i];
        if (target && !target.solved && !target.isAnimating) {
          let matchesPattern = true;
          for (let j = 0; j < WORD_LENGTH; j++) {
            const clue = target.clues[j];
            if (clue) {
              if (clue.status === 'correct' && guessWord[j] !== clue.char) {
                matchesPattern = false; break;
              }
              if (clue.status === 'present' && (guessWord[j] === clue.char || !guessWord.includes(clue.char))) {
                matchesPattern = false; break;
              }
            }
          }
          if (matchesPattern) {
            matchedIndex = i;
            isCorrectTarget = false;
            break;
          }
        }
      }
    }
    
    if (matchedIndex !== -1) {
      const row = document.getElementById(`row-empty-${matchedIndex}`);
      
      if (isCorrectTarget) {
        fillBlanksTargets[matchedIndex].solved = true;
        fillBlanksTargets[matchedIndex].solver = userData;
        const pts = fillBlanksTargets[matchedIndex].isYellowRow ? 15 : 10;
        fillBlanksTargets[matchedIndex].points = pts;
        addPoints(userData, pts);
        recordWin(userData && (userData.uniqueId || userData.nickname));
        
        if (row) {
          const avatar = row.querySelector('.guesser-avatar');
          if (avatar) {
            applyAvatarToImg(avatar, userData);
            avatar.classList.add('show');
            applyGuesserStreakVisual(row, avatar, userData);
            showFloatingPoints(pts, avatar.id);
          }
          
          for (let j = 0; j < WORD_LENGTH; j++) {
            const tile = document.getElementById(`tile-empty-${matchedIndex}-${j}`);
            if (tile) {
              tile.textContent = guessWord[j];
              tile.className = 'tile correct';
              tile.style.transform = 'scale(1.1)';
              setTimeout(() => tile.style.transform = '', 200);
            }
          }
        }
        
        if (fillBlanksTargets.every(t => t.solved)) {
          isGameOver = true;
          
          let mvpData = userData;
          const solverScores = {};
          fillBlanksTargets.forEach(t => {
            if (t.solver && t.solver.uniqueId) {
              if (!solverScores[t.solver.uniqueId]) {
                solverScores[t.solver.uniqueId] = { score: 0, words: 0, data: t.solver };
              }
              solverScores[t.solver.uniqueId].score += (t.points || 15);
              solverScores[t.solver.uniqueId].words++;
            }
          });
          
          let maxScore = 0;
          Object.values(solverScores).forEach(s => {
            if (s.score > maxScore) maxScore = s.score;
          });
          
          if (userData && userData.uniqueId && solverScores[userData.uniqueId] && solverScores[userData.uniqueId].score === maxScore) {
            mvpData = userData; // Final guesser is tied for points, they win the tiebreaker
          } else {
            const mvp = Object.values(solverScores).find(s => s.score === maxScore);
            if (mvp) mvpData = mvp.data;
          }

          setTimeout(() => {
            const multiWinList = document.getElementById('multiWinList');
            if (multiWinList) {
              multiWinList.innerHTML = '';
              fillBlanksTargets.forEach((t) => {
                const solverData = t.solver || { nickname: 'Unknown', profilePictureUrl: DEFAULT_VIEWER_AVATAR };
                const isMvp = (mvpData && solverData.uniqueId === mvpData.uniqueId);
                
                const item = document.createElement('div');
                item.className = `multi-win-item ${isMvp ? 'mvp' : ''}`;
                item.innerHTML = `
                  <img class="multi-win-avatar" src="${solverData.profilePictureUrl || DEFAULT_VIEWER_AVATAR}" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="Avatar">
                  <div class="multi-win-info">
                    <div class="multi-win-name">${solverData.nickname || 'Unknown'}</div>
                    <div class="multi-win-word">${t.word}</div>
                  </div>
                  <div class="multi-win-points">+${t.points || 15}</div>
                `;
                multiWinList.appendChild(item);
              });
            }
            triggerWinTransition(10000, true);
          }, 2200);
        }
      } else {
        // Pattern matched but wrong target word
        fillBlanksTargets[matchedIndex].isAnimating = true;
        if (row) {
          row.classList.remove('shake');
          void row.offsetWidth; // Trigger reflow
          row.classList.add('shake');
          
          const avatar = row.querySelector('.guesser-avatar');
          const originalAvatarSrc = avatar ? avatar.src : '';
          const originalAvatarShow = avatar ? avatar.classList.contains('show') : false;
          
          if (avatar) {
            applyAvatarToImg(avatar, userData);
            avatar.classList.add('show');
          }
          
          const targetWord = fillBlanksTargets[matchedIndex].word;
          let statuses = Array(WORD_LENGTH).fill('absent');
          let targetLetters = targetWord.split('');

          // First pass: correct
          for (let j = 0; j < WORD_LENGTH; j++) {
            if (guessWord[j] === targetWord[j]) {
              statuses[j] = 'correct';
              targetLetters[j] = null;
            }
          }
          
          // Second pass: present
          if (hardModeState === 'off') {
            for (let j = 0; j < WORD_LENGTH; j++) {
              if (statuses[j] !== 'correct' && targetLetters.includes(guessWord[j])) {
                statuses[j] = 'present';
                targetLetters[targetLetters.indexOf(guessWord[j])] = null;
              }
            }
          }

          for (let j = 0; j < WORD_LENGTH; j++) {
            const tile = document.getElementById(`tile-empty-${matchedIndex}-${j}`);
            if (tile) {
              tile.textContent = guessWord[j];
              tile.className = 'tile ' + statuses[j];
              if (statuses[j] !== 'correct') {
                 tile.style.transition = 'all 0.3s';
              }
              // optional: add small pulse effect for invalid guess
              tile.style.transform = 'scale(0.95)';
            }
          }
          
          setTimeout(() => {
            if (row) row.classList.remove('shake');
            
            if (!fillBlanksTargets[matchedIndex].solved) {
               fillBlanksTargets[matchedIndex].isAnimating = false;
               if (avatar) {
                 if (originalAvatarShow) {
                   avatar.src = originalAvatarSrc;
                 } else {
                   avatar.classList.remove('show');
                 }
               }
               for (let j = 0; j < WORD_LENGTH; j++) {
                 const tile = document.getElementById(`tile-empty-${matchedIndex}-${j}`);
                 if (tile) {
                   const clue = fillBlanksTargets[matchedIndex].clues[j];
                   tile.className = 'tile';
                   tile.style.transform = '';
                   if (clue) {
                     tile.textContent = clue.char;
                     tile.classList.add(clue.status);
                   } else {
                     tile.textContent = '';
                   }
                 }
               }
            }
          }, 3000); // revert after 3s
        }
      }
    }
    return;
  }

  let hardModeMsg = "";

  // Cek duplikat untuk semua mode (kecuali fillblanks)
  if (!isStarterGuess && isValidWord && guesses.includes(guessWord)) {
    isValidWord = false;
    if (lastLang === 'en') hardModeMsg = `Already guessed this round`;
    else if (lastLang === 'mixed') hardModeMsg = `Sudah ditebak / Already guessed`;
    else hardModeMsg = `Kata sudah ditebak di ronde ini`;
  }
  
  const isNoRepeatActive = isNoRepeatMode && (currentGameMode === 'wordle' || currentGameMode === 'word500' || currentGameMode === 'wordfit');
  if (!isStarterGuess && isValidWord && isNoRepeatActive) {
    if (new Set(guessWord).size !== guessWord.length) {
      isValidWord = false;
      if (lastLang === 'en') hardModeMsg = `No repeat letters allowed`;
      else if (lastLang === 'mixed') hardModeMsg = `Tidak boleh huruf ganda / No repeat letters`;
      else hardModeMsg = `Tidak boleh ada huruf ganda`;
    }
  }

  let hardModeConflictWord = null;

  if (!isStarterGuess && isValidWord) {
    const hmCheck = validateHardMode(guessWord);
    if (!hmCheck.valid) {
      hardModeMsg = hmCheck.msg;
      hardModeConflictWord = hmCheck.conflictWord || null;
      isValidWord = false; // Treat hard mode violation as invalid guess
    }
  }

  if (!isValidWord) {
    // Hapus dari dedup jika tebakan tidak valid (misal salah ejaan atau melanggar Hard Mode)
    // Supaya user bisa memperbaikinya atau menebak lagi setelah Hard Mode dimatikan
    if (userData) {
      const userId = userData.uniqueId || userData.nickname || 'anon';
      userGuessDedup.delete(`${userId}:${guessWord}`);
    }

    const now = Date.now();
    if (now - lastInvalidTime < 1200) {
      return false; // Skip to prevent flooding & flickering
    }
    lastInvalidTime = now;

    if (currentGameMode === 'fibble' && hardModeConflictWord && typeof showFibbleConflictRowBadgeOnly === 'function') {
      showFibbleConflictRowBadgeOnly(guessWord, hardModeConflictWord);
    }
  }

  const isWord500 = currentGameMode === 'word500';
  const isWordFit = currentGameMode === 'wordfit' || currentGameMode === 'colorfit';
  const isAnySortedMode = isWord500 || isWordFit;

  // Hapus baris invalid sebelumnya dari layar (saat ada tebakan baru masuk)
  if (isAnySortedMode && word500PendingInvalidRow) {
    if (isWordFit) renderWordFitBoard(isGiftPeekActive);
    else renderWord500Board(isGiftPeekActive);
  } else {
    if (word500PendingInvalidRow) {
      if (word500PendingInvalidRow.parentNode) word500PendingInvalidRow.remove();
      word500PendingInvalidRow = null;
    }
    const invalidRows = document.querySelectorAll('.is-invalid-row');
    invalidRows.forEach(el => {
      el.remove();
      if (board.children.length < getDisplayRows()) {
        board.appendChild(createEmptyBoardRow(board.children.length));
      }
    });
  }
  const invalidTooltips = document.querySelectorAll('.is-invalid-tooltip');
  invalidTooltips.forEach(el => {
    // Batalkan timer auto-dismiss agar tidak terjadi konflik
    if (el._fadeTimer) clearTimeout(el._fadeTimer);
    if (el._removeTimer) clearTimeout(el._removeTimer);
    el.remove();
  });

  const currentRow = guesses.length;
  
  // 1. Create a new row and attach to top of grid
  const row = document.createElement('div');
  row.className = 'board-row' + (isWordFit ? ' wordfit-row' : (isWord500 ? ' w500-row' : ''));
  row.id = `row-${currentRow}`;
  row.style.position = 'relative';
  if (!isValidWord) {
    row.style.zIndex = "5";
    if (isGameAnimationsEnabled) {
      row.classList.add('elastic-shake');
    }
  } else {
    if (isGameAnimationsEnabled) {
      row.classList.add('pop-in');
    }
  }
  
  let invalidTooltipMsg = hardModeMsg;
  if (!isValidWord && !hardModeMsg) {
    if (lastLang === 'en') invalidTooltipMsg = "Word not in dictionary";
    else if (lastLang === 'mixed') invalidTooltipMsg = "Kata tidak ada di kamus / Not in dictionary";
    else invalidTooltipMsg = "Kata tidak ada di kamus";
  }

  if (invalidTooltipMsg) {
    if (window.sounds) window.sounds.playInvalid();
    if (window.playHostAudio) playHostAudio('invalid');
    const tooltip = document.createElement('div');
    tooltip.className = 'row-tooltip is-invalid-tooltip' + (hardModeConflictWord ? ' clue-conflict-tooltip' : '');
    tooltip.textContent = invalidTooltipMsg;
    document.body.appendChild(tooltip);
    
    // Position it dynamically after row is rendered (avoid covering #warmleInfoBar in Warmle mode)
    requestAnimationFrame(() => {
      const rowRect = row.getBoundingClientRect();
      const tooltipHeight = tooltip.offsetHeight;
      let anchorTop = rowRect.top;
      if (currentGameMode === 'warmle' || currentGameMode === 'symble' || currentGameMode === 'fibble') {
        const barId = currentGameMode === 'symble' ? 'symbleInfoBar' : (currentGameMode === 'fibble' ? 'fibbleInfoBar' : 'warmleInfoBar');
        const infoBar = document.getElementById(barId);
        if (infoBar && infoBar.offsetParent !== null) {
          const barRect = infoBar.getBoundingClientRect();
          if (barRect.top > 0 && barRect.top < anchorTop) {
            anchorTop = barRect.top;
          }
        }
      }
      tooltip.style.position = 'fixed';
      tooltip.style.bottom = 'auto';
      tooltip.style.left = (rowRect.left + rowRect.width / 2) + 'px';
      tooltip.style.top = Math.max(8, anchorTop - tooltipHeight - 6) + 'px';
      tooltip.style.zIndex = '50';
    });

    // Auto-dismiss setelah 2.5 detik dengan fade-out
    // (tetap langsung hilang jika tebakan lain masuk via invalidTooltips.forEach(el => el.remove()))
    const TOOLTIP_LIFETIME = 2500;
    const FADE_DURATION = 400;
    const autoRemove = ((t) => {
      // Mulai fade-out 400ms sebelum hilang
      const fadeTimer = setTimeout(() => {
        if (t.parentNode) t.classList.add('is-fading-out');
      }, TOOLTIP_LIFETIME - FADE_DURATION);

      const removeTimer = setTimeout(() => {
        if (t.parentNode) t.remove();
      }, TOOLTIP_LIFETIME);

      // Simpan timer ID di elemen agar bisa dibatalkan jika tooltip dihapus paksa lebih awal
      t._fadeTimer = fadeTimer;
      t._removeTimer = removeTimer;
    })(tooltip);
  }
  
  const avatar = document.createElement('img');
  avatar.className = 'guesser-avatar show' + (isGameAnimationsEnabled ? ' spring-in' : '');
  avatar.id = `avatar-${currentRow}`;
  applyAvatarToImg(avatar, userData);
  row.appendChild(avatar);
  applyGuesserStreakVisual(row, avatar, userData);

  const tiles = [];
  for (let j = 0; j < WORD_LENGTH; j++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.id = `tile-${currentRow}-${j}`;
    tile.textContent = guessWord[j];
    
    if (currentGameMode === 'colorfit') {
      tile.classList.add(`color-${guessWord[j].toLowerCase()}`);
    }
    
    row.appendChild(tile);
    tiles.push(tile);
  }
  
  // 2. Determine statuses
  const guessArray = guessWord.split('');
  const targetArray = currentWord ? currentWord.split('') : [];
  let statuses = Array(WORD_LENGTH).fill('absent');
  
  let correctCount = 0;
  let presentCount = 0;
  let absentCount = 0;

  if (isValidWord) {
    if (currentGameMode === 'warmle') {
      for (let i = 0; i < WORD_LENGTH; i++) {
        const dist = Math.abs(guessWord.charCodeAt(i) - currentWord.charCodeAt(i));
        if (dist === 0) {
          statuses[i] = 'correct';
          correctCount++;
          if (!discoveredLetters[i]) {
            if (guessWord !== currentWord && !isStarterGuess) {
              addPoints(userData, 2);
              showFloatingPoints(2, `tile-${currentRow}-${i}`);
            }
            discoveredLetters[i] = guessWord[i];
          }
        } else if (dist >= 1 && dist <= 3) {
          if (!isNoYellowMode) {
            statuses[i] = 'present';
          }
          presentCount++;
        }
      }
      absentCount = WORD_LENGTH - correctCount - presentCount;
    } else if (currentGameMode === 'symble') {
      const symRes = evaluateSymbleGuess(guessWord, currentWord);
      statuses = symRes.statuses;
      correctCount = symRes.correctCount;
      presentCount = symRes.presentCount;
      absentCount = WORD_LENGTH - correctCount - presentCount;
    } else if (currentGameMode === 'fibble') {
      const fibRes = evaluateFibbleGuess(guessWord, currentWord);
      statuses = fibRes.statuses;
      correctCount = fibRes.correctCount;
      presentCount = fibRes.presentCount;
      absentCount = WORD_LENGTH - correctCount - presentCount;
    } else if (currentGameMode === 'xordle') {
      const xorRes = evaluateXordleGuess(guessWord);
      statuses = xorRes.statuses;
      correctCount = xorRes.correctCount;
      presentCount = xorRes.presentCount;
      absentCount = WORD_LENGTH - correctCount - presentCount;
    } else if (currentGameMode === 'absurdle') {
      if (!absurdleCandidates || absurdleCandidates.length === 0) {
        initAbsurdleCandidates();
      }
      const bestBucket = pickAbsurdleBucket(absurdleCandidates, guessWord, absurdleTurnCount);
      absurdleTurnCount++;
      if (bestBucket) {
        absurdleCandidates = bestBucket.words;
        statuses = [...bestBucket.statuses];
        currentWord = absurdleCandidates[0];
        correctCount = statuses.filter(s => s === 'correct').length;
        presentCount = statuses.filter(s => s === 'present').length;
        absentCount = WORD_LENGTH - correctCount - presentCount;

        if (statuses.every(s => s === 'correct') || (absurdleCandidates.length === 1 && guessWord === absurdleCandidates[0])) {
          statuses = Array(WORD_LENGTH).fill('correct');
          correctCount = WORD_LENGTH;
          presentCount = 0;
          absentCount = 0;
          currentWord = guessWord;
        }
      }
    } else {
      // First pass: correct
      for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessArray[i] === targetArray[i]) {
          statuses[i] = 'correct';
          targetArray[i] = null;
          correctCount++;
          
          // Wordle mode: hint discovery + assist points
          if (!isAnySortedMode && currentGameMode !== 'xordle' && currentGameMode !== 'fibble' && currentGameMode !== 'symble' && !discoveredLetters[i]) {
            if (guessWord !== currentWord && !isStarterGuess) {
              addPoints(userData, 2);
              showFloatingPoints(2, `tile-${currentRow}-${i}`);
              if (tiles[i]) tiles[i].dataset.firstDiscovery = '1';
            }
            const currentlyDiscovered = discoveredLetters.filter(l => l !== null).length;
            if (currentlyDiscovered < WORD_LENGTH - 1) {
              const letter = guessArray[i];
              discoveredLetters[i] = letter;
              const hintTile = document.getElementById(`hint-${i}`);
              if (hintTile) {
                hintTile.textContent = letter;
                hintTile.classList.add('discovered');
              }
            }
          }
          guessArray[i] = null;
        }
      }

      // Second pass: present
      for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessArray[i] !== null && targetArray.includes(guessArray[i])) {
          if (!isNoYellowMode || isAnySortedMode) {
            statuses[i] = 'present';
          }
          targetArray[targetArray.indexOf(guessArray[i])] = null;
          presentCount++;
        }
      }
      
      absentCount = WORD_LENGTH - correctCount - presentCount;
    }

    // Update read-only Virtual Indicator Keyboard (Wordle, Absurdle, Xordle)
    if (typeof updateVirtualKeyboardFromFeedback === 'function') {
      updateVirtualKeyboardFromFeedback(guessWord, statuses);
    }
    
    // Update Best Guess for Word500/WordFit
    if (isAnySortedMode && guessWord !== currentWord) {
      const score = (correctCount * 2) + presentCount;
      if (!bestGuess || score > bestGuess.score) {
        bestGuess = {
          word: guessWord,
          score: score,
          c: correctCount,
          p: presentCount,
          a: absentCount
        };
        updateBestGuessUI();
      }
    }
  }
  
  // 3. Apply tile classes
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (!isValidWord) {
      // Beda warna: oranye untuk "tidak cocok clue", pink untuk "bukan kata"
      tiles[i].classList.add(hardModeConflictWord ? 'clue-conflict' : 'invalid');
    } else if (isAnySortedMode) {
      // Word500 / WordFit: all tiles are blind (no color feedback)
      tiles[i].classList.add('blind');
    } else {
      // Wordle: normal colored feedback
      const flipCfg = getFlipSpeedConfig(queueLen);
      if (flipCfg.shouldFlip) {
        const stepDelay = flipCfg.stepDelay;
        const revealOffset = flipCfg.revealOffset;
        tiles[i].classList.add('flip-3d');
        tiles[i].style.animationDelay = `${i * stepDelay}ms`;

        // Suara ubin berputar sinkron dengan tiap kotak huruf
        setTimeout(() => {
          if (window.sounds && typeof window.sounds.playFlip === 'function') {
            window.sounds.playFlip(i);
          }
        }, i * stepDelay);

        setTimeout(() => {
          if (currentGameMode === 'symble' && typeof applySymbleTileAppearance === 'function') {
            applySymbleTileAppearance(tiles[i], statuses[i]);
          } else {
            tiles[i].classList.add(statuses[i]);
            if (currentGameMode === 'fibble' && typeof setupFibbleTileInteractions === 'function') {
              setupFibbleTileInteractions(row, tiles[i], guessWord, i);
            }
          }
          // Jika terbuka huruf hijau (correct), bunyikan chime halus + Discovery Pop pada penemuan pertama
          if (currentGameMode !== 'symble' && currentGameMode !== 'fibble' && statuses[i] === 'correct') {
            if (queueLen <= 2 && window.sounds && typeof window.sounds.playGreenChime === 'function') {
              window.sounds.playGreenChime();
            }
            if (tiles[i] && tiles[i].dataset.firstDiscovery === '1' && isGameAnimationsEnabled) {
              tiles[i].classList.remove('flip-3d');
              void tiles[i].offsetWidth;
              tiles[i].classList.add('tile-discovery-pop');
              if (typeof spawnTileMicroSparks === 'function' && queueLen <= 2) {
                spawnTileMicroSparks(tiles[i], '#4ade80', 4);
              }
            }
          }
        }, (i * stepDelay) + revealOffset);
      } else {
        if (currentGameMode === 'symble' && typeof applySymbleTileAppearance === 'function') {
          applySymbleTileAppearance(tiles[i], statuses[i]);
        } else {
          tiles[i].classList.add(statuses[i]);
          if (currentGameMode === 'fibble' && typeof setupFibbleTileInteractions === 'function') {
            setupFibbleTileInteractions(row, tiles[i], guessWord, i);
          }
        }
      }
    }
  }

  // 4. Word500 / WordFit: append feedback counters
  if (isWord500) {
    if (window.w500UseMastermind) {
      const mmContainer = document.createElement('div');
      mmContainer.className = 'mastermind-container';
      if (!isValidWord) {
        for (let m = 0; m < WORD_LENGTH; m++) {
          const b = document.createElement('div');
          b.className = 'mm-block empty';
          mmContainer.appendChild(b);
        }
      } else {
        for (let m = 0; m < correctCount; m++) { const b = document.createElement('div'); b.className = 'mm-block green'; mmContainer.appendChild(b); }
        for (let m = 0; m < presentCount; m++) { const b = document.createElement('div'); b.className = 'mm-block yellow'; mmContainer.appendChild(b); }
        for (let m = 0; m < absentCount; m++) { const b = document.createElement('div'); b.className = 'mm-block red'; mmContainer.appendChild(b); }
      }
      row.appendChild(mmContainer);
    } else {
      const greenClue = document.createElement('div');
      greenClue.className = 'w500-count green';
      greenClue.textContent = isValidWord ? correctCount : '';

      const yellowClue = document.createElement('div');
      yellowClue.className = 'w500-count yellow';
      yellowClue.textContent = isValidWord ? presentCount : '';

      const redClue = document.createElement('div');
      redClue.className = 'w500-count red';
      redClue.textContent = isValidWord ? absentCount : '';

      if (!isValidWord) {
        greenClue.className = 'w500-count empty-clue';
        yellowClue.className = 'w500-count empty-clue';
        redClue.className = 'w500-count empty-clue';
      }

      row.appendChild(greenClue);
      row.appendChild(yellowClue);
      row.appendChild(redClue);
    }
  } else if (isWordFit) {
    const exactClue = document.createElement('div');
    exactClue.className = 'wordfit-count ' + (isValidWord ? (correctCount > 0 ? 'green' : 'zero') : 'empty-clue');
    exactClue.textContent = isValidWord ? correctCount : '';

    const partialClue = document.createElement('div');
    partialClue.className = 'wordfit-count ' + (isValidWord ? (presentCount > 0 ? 'yellow' : 'zero') : 'empty-clue');
    partialClue.textContent = isValidWord ? presentCount : '';

    row.appendChild(exactClue);
    row.appendChild(partialClue);
  }

  let isClose = false;
  if (isValidWord && guessWord !== currentWord && (correctCount + presentCount >= Math.floor(WORD_LENGTH / 2) + 1)) {
    if (!hasPlayedCloseAudio) {
      hasPlayedCloseAudio = true;
      isClose = true;
      if (window.playHostAudio) playHostAudio('close');
    }
  }

  if (isAnySortedMode && isValidWord) {
    // Word500/WordFit valid: tambah ke history lalu render ulang terurut
    word500History.push({ word: guessWord, c: correctCount, p: presentCount, a: absentCount, score: (correctCount * 2) + presentCount, userData });
    guesses.push(guessWord);
    if (isWordFit) renderWordFitBoard(isGiftPeekActive);
    else renderWord500Board(isGiftPeekActive);
  } else if (isAnySortedMode && !isValidWord) {
    // Word500/WordFit invalid: masukkan ke dalam board di posisi terbaru (atas) menggantikan tebakan terbaru,
    // tetap terlihat sampai digantikan oleh tebakan berikutnya.
    row.classList.add(isWordFit ? 'wordfit-latest-row' : 'w500-latest-row', 'is-invalid-row');
    if (board.firstChild) {
      board.replaceChild(row, board.firstChild);
    } else {
      board.appendChild(row);
    }
    // Simpan referensi agar bisa dihapus tepat saat tebakan berikutnya masuk
    word500PendingInvalidRow = row;
  } else {
    // WORDLE / XORDLE: Tebakan terbaru berada di atas, kecuali di Xordle jika sudah ada baris 1/2 yang dikunci (pinned) di baris paling atas
    const pinnedXordleRow = (currentGameMode === 'xordle') ? board.querySelector('.board-row.xordle-solved-row') : null;
    if (pinnedXordleRow && pinnedXordleRow.parentNode === board) {
      board.insertBefore(row, pinnedXordleRow.nextSibling);
    } else {
      board.insertBefore(row, board.firstChild);
    }
    const displayRows = getDisplayRows();
    if (board.children.length > displayRows) {
      let toRemove = board.lastElementChild;
      if (toRemove && toRemove.classList.contains('xordle-solved-row') && toRemove.previousElementSibling) {
        toRemove = toRemove.previousElementSibling;
      } else if (currentGameMode === 'fibble' && toRemove && toRemove.querySelector('.tile.fibble-tile')) {
        // Smart Row Retention Fibble: jika semua baris sudah terisi tebakan, hapus baris lama yang nilai petunjuknya paling rendah
        const rowsArr = Array.from(board.children);
        let worstRow = toRemove;
        let worstScore = Infinity;
        for (let rIdx = rowsArr.length - 1; rIdx >= 1; rIdx--) {
          const candRow = rowsArr[rIdx];
          const firstFib = candRow.querySelector('.tile.fibble-tile');
          if (!firstFib) {
            worstRow = candRow;
            break;
          }
          const rw = firstFib.dataset.fibbleWord;
          const rec = rw ? fibbleWordMap[rw] : null;
          if (!rec) continue;
          let sc = 0;
          rec.fibStatuses.forEach(st => {
            if (st === 'correct') sc += 3;
            else if (st === 'present') sc += 1.5;
          });
          if (rec.isLieRevealed) sc += 4;
          if (rec.flaggedPos !== -1) sc += 2;
          if (sc < worstScore) {
            worstScore = sc;
            worstRow = candRow;
          }
        }
        toRemove = worstRow;
      }
      if (toRemove) board.removeChild(toRemove);
    }
    
    if (isValidWord) {
      guesses.push(guessWord);
      if (currentGameMode === 'symble' && guessWord !== currentWord && typeof onSymbleNonWinningGuess === 'function') {
        onSymbleNonWinningGuess(guesses.length, queueLen);
      }
      if (currentGameMode === 'fibble' && typeof onFibbleAfterGuess === 'function') {
        onFibbleAfterGuess(row, guessWord, guesses.length, queueLen);
      }
    } else {
      row.classList.add('is-invalid-row');
    }
  }

  // Flash baris clue yang berkonflik (Word500/Wordle hard mode)
  if (hardModeConflictWord && !isValidWord) {
    const allRows = board.querySelectorAll('.board-row');
    for (const boardRow of allRows) {
      if (boardRow === row) continue; // Skip row invalid itu sendiri
      const rowTiles = boardRow.querySelectorAll('.tile');
      let rowWord = '';
      rowTiles.forEach(t => rowWord += (t.textContent || ''));
      if (rowWord === hardModeConflictWord) {
        boardRow.classList.add('flash-conflict');
        setTimeout(() => boardRow.classList.remove('flash-conflict'), 1500);
        break;
      }
    }
  }
  
  // Check win
  let isWin = false;
  let winPts = 0;

  if (currentGameMode === 'xordle' && isValidWord && !isStarterGuess) {
    let matchedIdx = xordleTargets.findIndex((w, idx) => !xordleSolved[idx] && w === guessWord);
    if (matchedIdx !== -1) {
      // Jika kata pertama yang ketemu adalah slot kedua (indeks 1), tukar ke slot pertama (KATA 1 di kiri)
      if (matchedIdx === 1 && !xordleSolved[0]) {
        const tmpWord = xordleTargets[0];
        xordleTargets[0] = xordleTargets[1];
        xordleTargets[1] = tmpWord;
        matchedIdx = 0;
      }
      xordleSolved[matchedIdx] = true;
      const solverName = userData ? (userData.nickname || userData.uniqueId || 'Someone') : 'Someone';
      const solverId = userData ? (userData.uniqueId || userData.nickname || solverName) : solverName;
      const solverAvatar = (userData && userData.profilePictureUrl) ? userData.profilePictureUrl : DEFAULT_VIEWER_AVATAR;
      const solvedTotal = xordleSolved.filter(Boolean).length;
      const ptsForThisWord = (solvedTotal === 1) ? 15 : 10;
      xordleSolvers[matchedIdx] = { id: solverId, name: solverName, avatar: solverAvatar, word: guessWord, pts: ptsForThisWord, userData };

      // Penanda visual menarik pada baris yang menebak kata target (border emas + badge 1/2 atau 2/2)
      row.classList.add('xordle-solved-row');
      const badgeEl = document.createElement('span');
      badgeEl.className = 'xordle-row-badge';
      badgeEl.textContent = `${solvedTotal}/2`;
      row.appendChild(badgeEl);

      updateXordleTargetBarUI();

      if (solvedTotal < 2) {
        // Kata 1 ketemu -> beri poin, mainkan animasi wave di baris tersebut, dan lanjut cari Kata 2!
        addPoints(userData, ptsForThisWord);
        showFloatingPoints(ptsForThisWord, `avatar-${currentRow}`);
        showToast(`Kata 1/2 ditemukan oleh @${solverName}: ${guessWord}! (+${ptsForThisWord} Pts) Lanjut cari 1 kata lagi!`, 3200);
        if (window.playHostAudio) playHostAudio('close');

        if (isGameAnimationsEnabled) {
          const solvedTiles = row.querySelectorAll('.tile');
          setTimeout(() => {
            solvedTiles.forEach((t, idx) => {
              setTimeout(() => {
                t.classList.add('win-wave');
                if (window.sounds && typeof window.sounds.playWaveTile === 'function') {
                  window.sounds.playWaveTile(idx, solvedTiles.length);
                }
              }, idx * 100);
            });
          }, 950);
        }
      } else {
        // Kata 2 ketemu -> Ronde Xordle Selesai!
        const s0 = xordleSolvers[0] || { id: solverId, name: solverName, avatar: solverAvatar, word: xordleTargets[0], pts: 15 };
        const s1 = xordleSolvers[1] || { id: solverId, name: solverName, avatar: solverAvatar, word: xordleTargets[1], pts: 10 };
        const isSameSolver = (String(s0.id).toLowerCase() === String(s1.id).toLowerCase());

        if (isSameSolver) {
          // 1 orang memborong kedua kata -> tampilkan #winOverlay tunggal (+25 Pts total ronde: 15 + 10)
          isWin = true;
          winPts = 10; // 15 poin sudah ditambahkan saat Kata 1 ketemu
          currentWord = `${xordleTargets[0]} + ${xordleTargets[1]}`;
        } else {
          // 2 orang berbeda menjawab Kata 1 dan Kata 2 -> tampilkan #multiWinOverlay dengan kedua pemenang!
          isGameOver = true;
          guessQueue = [];
          addPoints(userData, 10);
          recordWin((s0 && s0.id) || (userData && (userData.uniqueId || userData.nickname)));
          showFloatingPoints(10, `avatar-${currentRow}`);
          lastRoundWinner = (s0 && s0.userData) ? s0.userData : userData;
          lastRoundTargetWord = xordleTargets[0] || xordleTargets[1];

          const multiWinList = document.getElementById('multiWinList');
          if (multiWinList) {
            multiWinList.innerHTML = '';
            [s0, s1].forEach((solver, idx) => {
              const item = document.createElement('div');
              item.className = `multi-win-item ${idx === 0 ? 'mvp' : ''}`;
              item.innerHTML = `
                <img class="multi-win-avatar" src="${solver.avatar || DEFAULT_VIEWER_AVATAR}" referrerpolicy="no-referrer" onerror="handleViewerAvatarError(this)" alt="Avatar">
                <div class="multi-win-info">
                  <div class="multi-win-name">${escapeHTML(solver.name || 'Someone')}</div>
                  <div class="multi-win-word">KATA ${idx + 1}: ${escapeHTML(solver.word || '')}</div>
                </div>
                <div class="multi-win-points">+${solver.pts} Pts</div>
              `;
              multiWinList.appendChild(item);
            });
          }

          if (isGameAnimationsEnabled) {
            const winningTiles = row.querySelectorAll('.tile');
            setTimeout(() => {
              winningTiles.forEach((t, idx) => {
                setTimeout(() => {
                  t.classList.add('win-wave');
                  if (window.sounds && typeof window.sounds.playWaveTile === 'function') {
                    window.sounds.playWaveTile(idx, winningTiles.length);
                  }
                }, idx * 100);
              });
            }, 1200);
            setTimeout(() => {
              triggerWinTransition(4500, true);
            }, 3600);
          } else {
            triggerWinTransition(4500, true);
          }
          return;
        }
      }
    } else if (correctCount === WORD_LENGTH) {
      // Kasus khas Xordle: 5 kotak hijau semua dari gabungan 2 kata, tapi bukan kata target
      showToast('5 huruf pas posisi gabungan 2 kata, tapi bukan kata target!', 2800);
    }
  } else if (guessWord === currentWord && !isStarterGuess) {
    isWin = true;
    winPts = (currentGameMode === 'absurdle') ? 30 : ((currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'symble' || currentGameMode === 'fibble') ? 15 : 10);
    const winFlipCfg = getFlipSpeedConfig(queueLen);
    const allFlippedDelay = winFlipCfg.shouldFlip
      ? ((WORD_LENGTH * winFlipCfg.stepDelay) + winFlipCfg.revealOffset + 100)
      : 180;
    const afterWaveDelay = isGameAnimationsEnabled
      ? (allFlippedDelay + (WORD_LENGTH * 95) + 220)
      : allFlippedDelay;

    if (currentGameMode === 'symble' && typeof revealSymbleRoundCipher === 'function') {
      setTimeout(() => revealSymbleRoundCipher(), afterWaveDelay);
    }
    if (currentGameMode === 'fibble' && typeof revealAllFibbleLiesOnBoard === 'function') {
      setTimeout(() => revealAllFibbleLiesOnBoard(), afterWaveDelay);
    }
  }

  if (isWin) {
    isGameOver = true;
    guessQueue = []; // Bug#1+#5 fix: clear antrian agar tebakan lama tidak masuk ronde baru
    

      if (winPts > 0) {
        addPoints(userData, winPts);
        recordWin(userData && (userData.uniqueId || userData.nickname));
        showFloatingPoints(winPts, `avatar-${currentRow}`);
      }
      lastRoundWinner = userData;
      lastRoundTargetWord = currentWord;
      if (currentGameMode === 'absurdle' && typeof recordAbsurdleUsedWord === 'function') {
        recordAbsurdleUsedWord(currentWord);
      }
      const winnerName = userData ? (userData.nickname || userData.uniqueId || 'Someone') : 'Someone';
      const avatarUrl = resolveViewerAvatar(userData, winnerName);
      const winOverlay = document.getElementById('winOverlay');
      const winAvatar = document.getElementById('winAvatar');
      if (winAvatar) {
        applyAvatarToImg(winAvatar, userData, winnerName);
      }
      document.getElementById('winName').textContent = winnerName;
      const displayWinPts = (currentGameMode === 'xordle') ? 25 : winPts;
      document.getElementById('winPts').textContent = `+${displayWinPts} Pts`;
      const winWordEl = document.getElementById('winWord');
      if (winWordEl) {
        if (currentGameMode === 'colorfit') {
          winWordEl.innerHTML = '';
          winWordEl.style.display = 'flex';
          winWordEl.style.justifyContent = 'center';
          winWordEl.style.gap = '8px';
          winWordEl.style.marginTop = '10px';
          
          for (let i = 0; i < currentWord.length; i++) {
            const letter = currentWord[i];
            const box = document.createElement('div');
            box.className = `color-box color-${letter.toLowerCase()}`;
            box.textContent = letter;
            box.style.width = '32px';
            box.style.height = '32px';
            box.style.fontSize = '18px';
            box.style.textShadow = 'none'; 
            winWordEl.appendChild(box);
          }
        } else {
          winWordEl.innerHTML = '';
          winWordEl.textContent = currentWord;
          winWordEl.style.display = 'block';
          winWordEl.style.fontSize = '';
          winWordEl.style.letterSpacing = '';
          winWordEl.style.marginTop = '';
        }
      }
      
      // Jika di mode Word500/WordFit, reveal seluruh grid sebelum overlay muncul
      if (currentGameMode === 'word500' || currentGameMode === 'wordfit') {
          if (currentGameMode === 'wordfit') renderWordFitBoard(true);
          else renderWord500Board(true);
      }
      
      // Tunggu 2 detik dulu agar jawaban di grid (dan efek reveal) terlihat, baru tampilkan overlay
      if (isGameAnimationsEnabled) {
        const winningRow = (currentGameMode === 'word500' || currentGameMode === 'wordfit') ? board.firstChild : row;
        const winFlipCfgForWave = getFlipSpeedConfig(queueLen);
        const waveStartDelay = winFlipCfgForWave.shouldFlip
          ? ((WORD_LENGTH * winFlipCfgForWave.stepDelay) + winFlipCfgForWave.revealOffset + 100)
          : 220;
        if (winningRow) {
          const winningTiles = winningRow.querySelectorAll('.tile');
          setTimeout(() => {
            winningTiles.forEach((t, idx) => {
              setTimeout(() => {
                t.classList.add('win-wave');
                if (typeof spawnTileMicroSparks === 'function') {
                  spawnTileMicroSparks(t, idx % 2 === 0 ? '#4ade80' : '#fde047', 5);
                }
                if (window.sounds && typeof window.sounds.playWaveTile === 'function') {
                  window.sounds.playWaveTile(idx, winningTiles.length);
                }
              }, idx * 95);
            });
          }, waveStartDelay);
        }
        
        const isBoardRevealMode = (currentGameMode === 'symble' || currentGameMode === 'fibble' || currentGameMode === 'word500' || currentGameMode === 'wordfit' || currentGameMode === 'colorfit' || currentGameMode === 'xordle');
        const preOverlayDelay = (currentGameMode === 'fibble') ? 3900 : (isBoardRevealMode ? 3600 : 3000);
        setTimeout(() => {
          triggerWinTransition(4000);
        }, preOverlayDelay); // Beri waktu penonton mengamati jawaban & sandi terbuka ("Oh!" moment)
      } else {
        triggerWinTransition(4000);
      }
  }

  if (isValidWord && !isWin && !isClose) {
    if (window.playHostAudio) playHostAudio('interaction');
  }
}
