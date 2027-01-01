// Incoming TikTok Chat Processor for Word Clash
function processWordClashChat(rawComment, userData) {
  if (currentGameMode !== 'wordclash') return;
  if (!rawComment || !userData) return;

  // Strip leading @mention replies (e.g. "@host M.A.K.A.N" or "@host M A K A N")
  var trimmed = String(rawComment).trim().replace(/^(?:@\S+\s+)+/, '').trim();
  if (!trimmed) return;

  var userId = String(userData.uniqueId || userData.userId || userData.nickname || 'viewer').toLowerCase();
  var displayName = String(userData.nickname || userData.uniqueId || 'Penonton').replace(/^@+/, '').trim() || 'Penonton';
  var avatarUrl = extractBestAvatarFromPayload(userData) || '';

  if (wcIsTeamWarActive()) {
    wcTwProcessChat(trimmed, userId, displayName, avatarUrl);
    return;
  }

  // Betta Aquarium viewer custom color command (!cupang / !warna / !ikan / !betta) — works in ANY phase!
  if (wcIsAquariumTheme() && wcAqHandleCustomColorCommand(trimmed, userId, displayName, userData)) {
    return;
  }

  // Non-playing phases (clash, ko_overlay, champion, R2+ rolling): comments can play Mini Word 500 directly!
  if (wcPhase !== 'lobby' && wcPhase !== 'rolling' && wcPhase !== 'playing' && wcPhase !== 'lag_grace') {
    wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
    return;
  }
  if (wcPhase === 'rolling' && wcRouletteRoundNum > 1) {
    wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
    return;
  }

  // Exact Mini Word 500 win works for ANYONE in ANY phase (even Lobby / Playing!)
  var miniExactWin = wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, false);

  // Lobby Phase (and R1 Rolling grace window): ONLY accept configured join keyword(s) (or `!duo @teman` in Duo mode)
  if (wcPhase === 'lobby' || (wcPhase === 'rolling' && wcRouletteRoundNum === 1)) {
    if (typeof wcDuoTryHandleLobbyCommand === 'function' && wcDuoTryHandleLobbyCommand(trimmed, userId, displayName, avatarUrl)) {
      return;
    }
    if (!wcMatchesJoinKeyword(trimmed)) {
      if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
      return;
    }
    if (wcPlayers.some(function(p) { return p.id === userId; })) {
      if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
      return;
    }
    if (wcPlayers.length >= wcSettings.maxPlayers) {
      if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
      return;
    }
    var newP = wcSpawnPlayerObj(userId, displayName, avatarUrl, false);
    wcPlayers.push(newP);
    if (typeof wcDuoOnPlayerJoined === 'function') wcDuoOnPlayerJoined(newP);
    wcRescaleAliveRadii();
    wcSpawnBurst(newP.x, newP.y, '#38bdf8', 8, 2.8);
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
    wcUpdateHud();
    if (wcPhase === 'lobby') {
      if (wcPlayers.length >= Math.max(WC_MIN_PLAYERS_TO_START, wcSettings.maxPlayers)) {
        wcSetupRound(1);
      } else {
        wcMaybeStartAutoLobbyCountdown();
      }
    }
    return;
  }

  // Playing / Lag-Grace Phase: support TikTok comment filter bypasses (dots/dashes/symbols & spaced letters like "M A K A N" or "MA KAN")
  var tokens = trimmed.split(/\s+/);
  var joinedAlpha = trimmed.toUpperCase().replace(/[^A-Z]/g, '');
  var cleanWord = '';
  var isConciseGuess = false;

  if (tokens.length === 1) {
    cleanWord = joinedAlpha;
    isConciseGuess = true;
  } else {
    var allSingleLetters = tokens.length >= 3 && tokens.length <= 20 && tokens.every(function(tk) {
      return tk.replace(/[^a-zA-Z]/g, '').length === 1;
    });
    if (allSingleLetters) {
      cleanWord = joinedAlpha;
      isConciseGuess = true;
    } else if (tokens.length >= 2 && tokens.length <= 3 && joinedAlpha.length >= 3 && joinedAlpha.length <= 35 && wcIsValidDictionaryWord(joinedAlpha)) {
      cleanWord = joinedAlpha;
      isConciseGuess = true;
    } else if (tokens.length === 2) {
      cleanWord = tokens[0].toUpperCase().replace(/[^A-Z]/g, '');
      isConciseGuess = false;
    } else {
      return; // Ignore normal multi-word chat sentences
    }
  }
  if (!cleanWord) return;

  // Playing Phase
  if (!wcCurrentRule) return;
  if (cleanWord.length < 3 || cleanWord.length > 35) return;

  // Respect global Bad Words Filter (STOPWORDS) so profanity never enters the arena or champion overlay
  if (typeof isBadWordsFilterOn !== 'undefined' && isBadWordsFilterOn && typeof STOPWORDS !== 'undefined' && Array.isArray(STOPWORDS)) {
    for (var bwi = 0; bwi < STOPWORDS.length; bwi++) {
      var badW = STOPWORDS[bwi];
      if (cleanWord === badW || (badW.length >= 5 && cleanWord.indexOf(badW) !== -1)) {
        return;
      }
    }
  }

  var player = wcPlayers.find(function(p) { return p.id === userId; });

  // Auto-Join in Round 1 for viewers not yet in arena
  if (!player) {
    if (wcRoundNumber === 1 && wcSettings.joinMode === 'auto' && wcPlayers.length < wcSettings.maxPlayers) {
      // Only auto-join if their word is at least a real dictionary word (or duplicate of a used word)
      var isDupAuto = wcUsedWords.has(cleanWord);
      if (!isDupAuto && (!wcCurrentRule.check(cleanWord) || !wcIsValidDictionaryWord(cleanWord))) {
        if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
        return;
      }
      player = wcSpawnPlayerObj(userId, displayName, avatarUrl, false);
      wcPlayers.push(player);
      if (typeof wcDuoOnPlayerJoined === 'function') wcDuoOnPlayerJoined(player);
      wcRescaleAliveRadii();
      if (isDupAuto) {
        wcTriggerDuplicateReject(player, cleanWord);
        wcUpdateHud();
        return;
      }
      wcMarkPlayerSafe(player, cleanWord);
      return;
    }
    // Spectator / not auto-joined in R2+: allow 5-letter comments to play Mini Word 500 (red shake on wrong)
    if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
    return;
  }

  // Already knocked out or already safe this round (in Duo mode, carried partner can still answer to earn 2/2 KOMPAK +Perisai!)
  var canDuoKompakAnswer = (typeof wcIsDuoActive === 'function') && wcIsDuoActive() && player.alive && player.safe && !player.duoAnsweredSelf;
  if (!player.alive || (player.safe && !canDuoKompakAnswer)) {
    if (!miniExactWin) wcTryHandleMiniW500Comment(trimmed, userId, displayName, avatarUrl, true);
    return;
  }

  // Duplicate word check (DO NOT eliminate; reject with shake + red floating pill)
  if (wcUsedWords.has(cleanWord)) {
    wcTriggerDuplicateReject(player, cleanWord);
    return;
  }

  // Dictionary + Root-word + Rule check (show crisp short shake alert on concise/spaced guesses; never eliminates player)
  if (!wcIsValidDictionaryWord(cleanWord)) {
    if (isConciseGuess) wcTriggerInvalidReject(player, cleanWord, 'dict');
    return;
  }
  if (typeof wcIsRootWordOnlyEnabled === 'function' && wcIsRootWordOnlyEnabled() && typeof wcIsKbbiRootWord === 'function' && !wcIsKbbiRootWord(cleanWord)) {
    if (isConciseGuess) wcTriggerInvalidReject(player, cleanWord, 'root');
    return;
  }
  if (!wcCurrentRule.check(cleanWord)) {
    if (isConciseGuess) wcTriggerInvalidReject(player, cleanWord, 'rule');
    return;
  }

  wcMarkPlayerSafe(player, cleanWord);
}

// Smooth 2D Physics & Render Loop (Runs ONLY while in wordclash mode)
function wcRenderLoop(now) {
  if (currentGameMode !== 'wordclash') {
    wcRafId = null;
    return;
  }
  wcRafId = requestAnimationFrame(wcRenderLoop);

  var dt = Math.min(0.05, Math.max(0.001, (now - wcLastFrameTs) / 1000));
  wcLastFrameTs = now;

  var canvas = document.getElementById('wcArenaCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var arenaBoxEl = document.getElementById('wcArenaBox');

  if (wcIsTeamWarActive()) {
    wcTwRenderFrame(canvas, ctx, now, dt);
    return;
  }

  // Update smooth Auto-Join Lobby countdown (loops if fewer than WC_MIN_PLAYERS_TO_START joined!)
  if (!wcPaused && wcPhase === 'lobby' && wcSettings.joinMode === 'auto' && !wcBotDemoActive && wcLobbyStartTs > 0) {
    var lElapsed = Math.max(0, now - wcLobbyStartTs);
    var lRemainMs = Math.max(0, wcLobbyDurationMs - lElapsed);
    var lRemainSec = lRemainMs / 1000;
    var lPct = Math.max(0, (lRemainMs / Math.max(1, wcLobbyDurationMs)) * 100);
    var lCeil = Math.ceil(lRemainSec);
    var joinedAliveCnt = wcPlayers.filter(function(p) { return p.alive; }).length;
    var hasMinPlayers = joinedAliveCnt >= WC_MIN_PLAYERS_TO_START;
    wcLobbyAutoSec = lCeil;
    var tElL = document.getElementById('wcTimerNum');
    var fElL = document.getElementById('wcFuseFill');
    var scopeElL = document.getElementById('wcRuleScopeTag');
    if (tElL) {
      tElL.classList.toggle('danger', hasMinPlayers && lRemainSec <= 3.0);
      tElL.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> ' + lRemainSec.toFixed(1) + 's';
    }
    if (fElL) {
      fElL.classList.toggle('danger', hasMinPlayers && lRemainSec <= 3.0);
      fElL.style.width = lPct.toFixed(1) + '%';
    }
    if (scopeElL) {
      scopeElL.textContent = hasMinPlayers
        ? ('MULAI ' + lCeil + 's')
        : ('MIN ' + joinedAliveCnt + '/' + WC_MIN_PLAYERS_TO_START + ' · ' + lCeil + 's');
    }
    if (lRemainMs <= 0) {
      if (!hasMinPlayers) {
        // Loop lobby join countdown until at least WC_MIN_PLAYERS_TO_START (3) players have joined
        var loopSec = Math.max(5, parseInt(wcSettings.lobbyDuration, 10) || 15);
        wcLobbyDurationMs = loopSec * 1000;
        wcLobbyStartTs = now;
        wcLobbyAutoSec = loopSec;
        wcRefreshLobbySubText();
        if (tElL) {
          tElL.classList.remove('danger');
          tElL.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> ' + loopSec.toFixed(1) + 's';
        }
        if (fElL) {
          fElL.classList.remove('danger');
          fElL.style.width = '100%';
        }
        if (wcIsAquariumTheme() && joinedAliveCnt > 0 && typeof wcAqSpawnFloatTag === 'function') {
          var needCnt = WC_MIN_PLAYERS_TO_START - joinedAliveCnt;
          wcAqSpawnFloatTag(WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5, WC_AQ_WATER_TOP + 34, 'BUTUH ' + needCnt + ' PEMAIN LAGI!', '#0f172a', '#fde047');
        }
      } else {
        wcLobbyStartTs = 0;
        wcSetupRound(1);
      }
    }
  }

  // Update smooth roulette progress bar during rolling phase
  if (!wcPaused && wcPhase === 'rolling') {
    var rElapsed = Math.max(0, now - wcRouletteStartTs);
    var rPct = Math.min(100, (rElapsed / Math.max(1, wcRouletteDurationMs)) * 100);
    var rRemain = Math.max(0, (wcRouletteDurationMs - rElapsed) / 1000);
    var rollFillEl = document.getElementById('wcRollProgressFill');
    var scopeElR = document.getElementById('wcRuleScopeTag');
    var timerElR = document.getElementById('wcTimerNum');
    var inDuoHold = (typeof window.wcRouletteDuoHoldMs === 'number' && window.wcRouletteDuoHoldMs > 0 && rElapsed < window.wcRouletteDuoHoldMs && !wcRouletteLockedBeat);
    if (rollFillEl) rollFillEl.style.width = rPct.toFixed(1) + '%';
    if (scopeElR) {
      scopeElR.textContent = wcRouletteLockedBeat
        ? ('MULAI ' + rRemain.toFixed(1) + 's')
        : (inDuoHold ? ('SIAP ' + rRemain.toFixed(1) + 's') : ('ACAK ' + rRemain.toFixed(1) + 's'));
    }
    if (timerElR) {
      timerElR.innerHTML = wcRouletteLockedBeat
        ? ('<i class="fa-solid fa-lock"></i> ' + rRemain.toFixed(1) + 's')
        : (inDuoHold
          ? ('<i class="fa-solid fa-user-group"></i> ' + rRemain.toFixed(1) + 's')
          : ('<i class="fa-solid fa-shuffle"></i> ' + rRemain.toFixed(1) + 's'));
    }
  }

  // Update +3.0s Stream Lag Grace countdown (still accepting late TikTok chat answers!)
  if (!wcPaused && wcPhase === 'lag_grace') {
    var lagElapsed = Math.max(0, now - wcLagStartTs);
    var lagRemainMs = Math.max(0, wcLagDurationMs - lagElapsed);
    var lagRemainSec = lagRemainMs / 1000;
    var lagPct = Math.max(0, (lagRemainMs / Math.max(1, wcLagDurationMs)) * 100);
    var tElLag = document.getElementById('wcTimerNum');
    var fElLag = document.getElementById('wcFuseFill');
    var scopeElLag = document.getElementById('wcRuleScopeTag');
    if (tElLag) {
      tElLag.classList.remove('danger');
      tElLag.classList.add('lag');
      tElLag.innerHTML = '<i class="fa-solid fa-hourglass-end"></i> +' + lagRemainSec.toFixed(1) + 's';
    }
    if (fElLag) {
      fElLag.classList.remove('danger');
      fElLag.classList.add('lag');
      fElLag.style.width = lagPct.toFixed(1) + '%';
    }
    if (scopeElLag) scopeElLag.textContent = 'LAG +' + lagRemainSec.toFixed(1) + 's';
    var lagCeil = Math.ceil(lagRemainSec);
    if (lagCeil >= 1 && lagCeil <= 3 && lagCeil !== wcLagLastTickSec) {
      wcLagLastTickSec = lagCeil;
      if (window.sounds && typeof window.sounds.playWordClashTick === 'function') {
        window.sounds.playWordClashTick(lagCeil, true);
      } else if (window.sounds && typeof window.sounds.playKey === 'function') {
        window.sounds.playKey();
      }
    }
    if (lagRemainMs <= 0) {
      wcStartBattlePhase();
    }
  }

  // Update live countdown inside 3-second Memorial overlay
  if (!wcPaused && wcPhase === 'ko_overlay' && wcMemorialStartTs > 0) {
    var memRemainMs = Math.max(0, wcMemorialDurationMs - (now - wcMemorialStartTs));
    var memFoot = document.getElementById('wcMemorialFoot');
    if (memFoot) {
      memFoot.innerHTML = wcFormatMemorialFoot(Math.ceil(memRemainMs / 1000));
    }
  }

  // Update dedicated 3-second Clash Battle countdown & guaranteed final-second sweeper
  if (!wcPaused && wcPhase === 'clash') {
    var cElapsed = Math.max(0, now - wcClashStartTs);
    var cRemainMs = Math.max(0, wcClashDurationMs - cElapsed);
    var cRemainSec = cRemainMs / 1000;
    var cPct = Math.max(0, (cRemainMs / Math.max(1, wcClashDurationMs)) * 100);
    var tElC = document.getElementById('wcTimerNum');
    var fElC = document.getElementById('wcFuseFill');
    var scopeElC = document.getElementById('wcRuleScopeTag');
    if (tElC) {
      tElC.classList.add('danger');
      tElC.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i> ' + cRemainSec.toFixed(1) + 's';
    }
    if (fElC) {
      fElC.classList.add('danger');
      fElC.style.width = cPct.toFixed(1) + '%';
    }
    if (scopeElC) scopeElC.textContent = 'CLASH ' + cRemainSec.toFixed(1) + 's';

    // Zero remote auto-shatter: targets break ONLY on physical collision with a safe hunter.
    // Once all targets have been physically smashed, hold a crisp 0.45s impact beat then advance to Memorial!
    var remainingTargets = wcPlayers.filter(function(p) { return p.alive && !p.safe; });
    if (remainingTargets.length === 0) {
      if (!wcClashClearDoneTs) wcClashClearDoneTs = now;
      var clearHoldMs = wcIsAquariumTheme() ? 1150 : 750;
      if (now - wcClashClearDoneTs >= clearHoldMs) {
        wcFinishBattlePhase();
      }
    } else if (cElapsed >= wcClashDurationMs) {
      wcFinishBattlePhase();
    }
  }

  // Update fuse countdown during playing phase (only ticks once players are active)
  if (!wcPaused && wcPhase === 'playing' && wcTimerStarted) {
    wcTimeLeft = Math.max(0, wcTimeLeft - dt);
    var pct = Math.max(0, (wcTimeLeft / Math.max(1, wcMaxTime)) * 100);
    var isDanger = (wcTimeLeft <= 5.0);
    var tEl = document.getElementById('wcTimerNum');
    var fEl = document.getElementById('wcFuseFill');
    if (tEl) {
      tEl.classList.toggle('danger', isDanger);
      tEl.innerHTML = '<i class="fa-solid fa-stopwatch"></i> ' + wcTimeLeft.toFixed(1) + 's';
    }
    if (fEl) {
      fEl.classList.toggle('danger', isDanger);
      fEl.style.width = pct + '%';
    }
    if (arenaBoxEl) arenaBoxEl.classList.toggle('is-warning', isDanger);

    // Subtle warning tick at 5, 4, 3, 2, 1 seconds
    var ceilSec = Math.ceil(wcTimeLeft);
    if (isDanger && ceilSec >= 1 && ceilSec <= 5 && ceilSec !== wcLastTickSec) {
      wcLastTickSec = ceilSec;
      if (window.sounds && typeof window.sounds.playWordClashTick === 'function') {
        window.sounds.playWordClashTick(ceilSec, false);
      } else if (window.sounds && typeof window.sounds.playKey === 'function') {
        window.sounds.playKey();
      }
    }

    if (wcTimeLeft <= 0) {
      if (arenaBoxEl) arenaBoxEl.classList.remove('is-warning');
      wcStartLagGracePhase();
    }
  } else if (arenaBoxEl && arenaBoxEl.classList.contains('is-warning')) {
    arenaBoxEl.classList.remove('is-warning');
  }

  // Smooth organic wander + damped elastic collisions (ZERO jitter)
  var alive = wcPlayers.filter(function(p) { return p.alive; });
  var safeCountRound = 0;
  var unsafeCountRound = 0;
  if (wcPhase === 'playing' || wcPhase === 'lag_grace') {
    for (var si = 0; si < alive.length; si++) {
      if (alive[si].safe) safeCountRound++; else unsafeCountRound++;
    }
  }
  var useRingSep = (wcPhase === 'playing' || wcPhase === 'lag_grace') && safeCountRound > 0 && unsafeCountRound > 0;
  if (typeof wcIsCarromTheme === 'function' && wcIsCarromTheme() && typeof wcCarromRenderFrame === 'function') {
    wcCarromRenderFrame(canvas, ctx, arenaBoxEl, alive, dt, now);
    return;
  }
  var isAquariumNow = wcIsAquariumTheme();
  if (isAquariumNow) wcAqSyncTankBounds();
  var isAqHitStop = false;
  if (isAquariumNow && wcAqState.hitStop > 0) {
    wcAqState.hitStop = Math.max(0, wcAqState.hitStop - dt);
    isAqHitStop = true;
  }
  var aqTopWinId = isAquariumNow ? wcGetTopWinsLeaderId() : '';
  var aqLowPowerPhys = document.body.classList.contains('low-power-mode');
  var aqNoAnimPhys = document.body.classList.contains('no-animations');
  var useAqDivider = isAquariumNow && (wcPhase === 'playing' || wcPhase === 'lag_grace');

  for (var i = 0; i < alive.length; i++) {
    var p = alive[i];
    if (isAqHitStop) continue;
    if (wcPaused) {
      p.vx *= 0.86;
      p.vy *= 0.86;
    } else if (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'lobby' || wcPhase === 'rolling') {
      // Lazy-init per-player personality traits (natural idle-glide rhythm, mixed orbit dir, unique bob phase)
      if (typeof p.orbitDir !== 'number') p.orbitDir = Math.random() < 0.5 ? 1 : -1;
      if (typeof p.bobPhase !== 'number') p.bobPhase = Math.random() * Math.PI * 2;
      if (typeof p.moveStateTimer !== 'number') {
        p.isResting = Math.random() < 0.28;
        p.moveStateTimer = 0.6 + Math.random() * 1.9;
        p.speedJitter = 0.86 + Math.random() * 0.34;
      }

      if (p.clashTrail && p.clashTrail.length > 0) p.clashTrail.length = 0;
      var isNervousUnsafe = (!p.safe) && ((wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0) || wcPhase === 'lag_grace');
      var transitioningOut = false;

      if (isAquariumNow) {
        var aqDtScale = Math.min(2.5, Math.max(0.5, dt * 60));
        var frSoft = wcAqGetFishRadius(p.r);
        var softL = WC_AQ_TANK.x + frSoft + 24;
        var softR = WC_AQ_TANK.x + WC_AQ_TANK.w - frSoft - 24;
        var softT = WC_AQ_WATER_TOP + frSoft + 12;
        var softB = WC_AQ_SAND_Y - frSoft - 14;
        if (useAqDivider) {
          if (p.safe && p.aqInSafeZone) softB = Math.max(softT + 10, WC_AQ_DIVIDER_Y - frSoft - 12);
          else if (!p.safe && p.aqInLowerZone) softT = Math.min(softB - 10, WC_AQ_DIVIDER_Y + frSoft + 12);
          if (typeof p.aqTargetY === 'number' && (p.aqTargetY < softT || p.aqTargetY > softB)) {
            if ((p.safe && p.aqInSafeZone) || (!p.safe && p.aqInLowerZone)) {
              p.aqTargetY = softT + Math.random() * Math.max(12, softB - softT);
            }
          }
        }

        // Lazy-init rich natural aquarium swimming behavior (hover / slow_cruise / vertical_glide / patrol)
        if (!p.aqBehavior) {
          var initRoll = Math.random();
          p.aqBehavior = initRoll < 0.30 ? 'hover' : (initRoll < 0.62 ? 'slow_cruise' : (initRoll < 0.86 ? 'vertical_glide' : 'patrol'));
          p.aqBehaviorTimer = 1.6 + Math.random() * 3.0;
          p.aqTurnCooldown = 0.8 + Math.random() * 1.4;
          p.aqVertDir = Math.random() < 0.5 ? -1 : 1; // -1 = swim up, +1 = swim down
          p.aqVertStage = 0; // 0 = leg 1 (up or down), 1 = brief pause, 2 = return leg (down or up)
          p.aqCruiseDir = (typeof p.aqFacing === 'number' && p.aqFacing !== 0) ? (p.aqFacing >= 0 ? 1 : -1) : (Math.random() < 0.5 ? 1 : -1);
          p.aqCruiseSpeed = 0.34 + Math.random() * 0.36;
          p.aqTargetY = softT + Math.random() * Math.max(12, softB - softT);
        }

        if (p.aqBurstTimer > 0) p.aqBurstTimer = Math.max(0, p.aqBurstTimer - dt);
        if (p.aqTurnCooldown > 0) p.aqTurnCooldown = Math.max(0, p.aqTurnCooldown - dt);

        if (isNervousUnsafe) {
          p.isResting = false;
          p.aqBehavior = 'patrol';
        } else {
          p.aqBehaviorTimer -= dt;
          if (p.aqBehaviorTimer <= 0) {
            var prevBeh = p.aqBehavior;
            var rBeh = Math.random();
            if (prevBeh === 'vertical_glide' && p.aqVertStage === 0) {
              // Complete natural up-then-down (or down-then-up) arc smoothly!
              p.aqVertStage = 1;
              p.aqVertDir = -p.aqVertDir;
              p.aqBehaviorTimer = 1.6 + Math.random() * 2.0;
              p.aqTargetY = (p.aqVertDir < 0)
                ? (softT + Math.random() * Math.max(10, (softB - softT) * 0.25))
                : (softB - Math.random() * Math.max(10, (softB - softT) * 0.25));
            } else {
              // Pick diverse next state so fish never feel synchronized or monotonous
              if (rBeh < 0.30) {
                p.aqBehavior = 'hover';
                p.aqBehaviorTimer = 2.2 + Math.random() * 2.8; // calmly hover in place 2.2-5.0s
              } else if (rBeh < 0.62) {
                p.aqBehavior = 'slow_cruise';
                p.aqBehaviorTimer = 2.4 + Math.random() * 2.8;
                p.aqCruiseSpeed = 0.26 + Math.random() * 0.32;
                // Only occasionally choose to face the other way (30% chance, biased away from nearby wall)
                if (p.x < softL + 32) p.aqCruiseDir = 1;
                else if (p.x > softR - 32) p.aqCruiseDir = -1;
                else if (Math.random() < 0.28) p.aqCruiseDir = -p.aqCruiseDir;
                p.aqTargetY = softT + Math.random() * Math.max(12, softB - softT);
              } else if (rBeh < 0.87) {
                p.aqBehavior = 'vertical_glide';
                p.aqVertStage = 0;
                // Swim up if lower half, down if upper half (natural vertical exploration!)
                var midZoneY = (softT + softB) * 0.5;
                p.aqVertDir = (p.y > midZoneY) ? -1 : 1;
                p.aqBehaviorTimer = 1.7 + Math.random() * 2.1;
                p.aqTargetY = (p.aqVertDir < 0)
                  ? (softT + Math.random() * Math.max(8, (softB - softT) * 0.22))
                  : (softB - Math.random() * Math.max(8, (softB - softT) * 0.22));
              } else {
                p.aqBehavior = 'patrol';
                p.aqBehaviorTimer = 1.8 + Math.random() * 1.8;
                p.aqCruiseSpeed = 0.68 + Math.random() * 0.36;
                if (p.x < softL + 36) p.aqCruiseDir = 1;
                else if (p.x > softR - 36) p.aqCruiseDir = -1;
                else if (Math.random() < 0.35) p.aqCruiseDir = -p.aqCruiseDir;
                p.aqTargetY = softT + Math.random() * Math.max(12, softB - softT);
                p.aqBurstTimer = 0.22 + Math.random() * 0.16;
              }
            }
          }
        }

        p.isResting = (p.aqBehavior === 'hover') && !isNervousUnsafe;
        var aqSpecObj = (p && p.id && typeof wcAqGetUserShowSpec === 'function') ? wcAqGetUserShowSpec(p.id, p) : null;
        var aqSpecId = aqSpecObj ? aqSpecObj.id : '';
        var aqTargVx = 0;
        var aqTargVy = 0;
        var aqEase = 0.045;

        if (isNervousUnsafe) {
          p.wanderTurn += (Math.random() - 0.5) * 0.011;
          p.wanderTurn = Math.max(-0.045, Math.min(0.045, p.wanderTurn));
          p.wanderAngle += p.wanderTurn;
          aqTargVx = Math.cos(p.wanderAngle) * p.cruiseSpeed * 1.32;
          aqTargVy = Math.sin(p.wanderAngle) * p.cruiseSpeed * 1.05;
          aqEase = 0.062;
        } else if (typeof wcAqIsJellyfishSpecId === 'function' ? wcAqIsJellyfishSpecId(aqSpecId) : (aqSpecId === 'vip_sakura_jellyfish')) {
          // Authentic Jellyfish vertical pulsing float: rhythmic upward bell jet contraction -> buoyant downward drift!
          var jWave = Math.sin(now * 0.0028 + (p.bobPhase || 0));
          var jPulse = Math.max(0, jWave);
          p.aqJellyPulse = jPulse;
          var nearTopJ = p.y < (softT + 22);
          var nearBotJ = p.y > (softB - 22);
          if (nearTopJ) {
            aqTargVy = 0.36;
          } else if (nearBotJ) {
            aqTargVy = -0.82 * (0.45 + jPulse * 0.75);
          } else {
            aqTargVy = (jPulse > 0.25) ? (-0.78 * jPulse) : 0.34;
          }
          aqTargVx = (p.aqCruiseDir || 1) * (0.16 + jPulse * 0.24) + Math.sin(now * 0.0011 + (p.bobPhase || 0)) * 0.14;
          aqEase = 0.055;
        } else if (aqSpecId === 'vip_squid_3d') {
          // Authentic Squid jet-propulsion burst -> smooth diagonal/vertical glide!
          var sqCycle = Math.sin(now * 0.0032 + (p.bobPhase || 0));
          var sqJet = Math.pow(Math.max(0, sqCycle), 3);
          var dySq = (typeof p.aqTargetY === 'number' ? p.aqTargetY : (softT + softB) * 0.5) - p.y;
          if (Math.abs(dySq) < 14) {
            p.aqTargetY = softT + Math.random() * Math.max(18, softB - softT);
            dySq = p.aqTargetY - p.y;
          }
          var sqDirY = Math.max(-1.05, Math.min(1.05, dySq * 0.026));
          var sqSpd = 0.34 + sqJet * 1.18;
          aqTargVx = (p.aqCruiseDir || 1) * sqSpd * 0.85;
          aqTargVy = sqDirY * (0.48 + sqJet * 1.10);
          aqEase = sqJet > 0.25 ? 0.11 : 0.032;
        } else if (p.aqBehavior === 'hover') {
          // Calm floating rest: near-zero drift, subtle vertical buoyancy breathing only
          aqTargVx = 0;
          aqTargVy = Math.sin(now * 0.0018 + (p.bobPhase || 0)) * 0.09;
          aqEase = 0.055;
        } else if (p.aqBehavior === 'vertical_glide') {
          // Smooth climb upward then glide downward while keeping gentle forward drift (no monotonous flipping!)
          var dyV = (typeof p.aqTargetY === 'number' ? p.aqTargetY : (softT + softB) * 0.5) - p.y;
          var vMag = Math.max(-0.88, Math.min(0.88, dyV * 0.022));
          if (Math.abs(dyV) > 8 && Math.abs(vMag) < 0.26) vMag = (dyV >= 0 ? 0.26 : -0.26);
          aqTargVy = vMag;
          // Gentle forward movement in current facing direction so pitch tilts gracefully up/down
          var keepDir = (p.aqFacing >= 0) ? 1 : -1;
          if ((keepDir < 0 && p.x < softL + 16) || (keepDir > 0 && p.x > softR - 16)) {
            aqTargVx = 0;
          } else {
            aqTargVx = keepDir * (0.14 + Math.min(0.18, Math.abs(vMag) * 0.24));
          }
          aqEase = 0.042;
        } else if (p.aqBehavior === 'slow_cruise') {
          var slowSpd = (p.aqCruiseSpeed || 0.38) * (p.cruiseSpeed || 0.9);
          aqTargVx = (p.aqCruiseDir || 1) * slowSpd;
          var dyS = (typeof p.aqTargetY === 'number' ? p.aqTargetY : p.y) - p.y;
          aqTargVy = Math.max(-0.34, Math.min(0.34, dyS * 0.012)) + Math.sin(now * 0.0016 + (p.bobPhase || 0)) * 0.08;
          aqEase = 0.036;
        } else {
          // 'patrol': confident relaxed swim with gentle curve
          var bMul = p.aqBurstTimer > 0 ? (1 + p.aqBurstTimer * 1.15) : 1;
          var patSpd = (p.aqCruiseSpeed || 0.78) * (p.cruiseSpeed || 0.9) * bMul;
          aqTargVx = (p.aqCruiseDir || 1) * patSpd;
          var dyP = (typeof p.aqTargetY === 'number' ? p.aqTargetY : p.y) - p.y;
          aqTargVy = Math.max(-0.52, Math.min(0.52, dyP * 0.015));
          aqEase = 0.046;
        }

        p.vx += (aqTargVx - p.vx) * Math.min(1, aqEase * aqDtScale);
        p.vy += (aqTargVy - p.vy) * Math.min(1, aqEase * aqDtScale);

        // Natural glass-edge awareness: gently turn back across the tank instead of camping along the side glass
        if (!isNervousUnsafe) {
          if (p.x < softL && p.vx < 0) {
            p.vx *= 0.84;
            if (p.x < softL - 6) {
              p.aqCruiseDir = 1;
              if (p.aqBehavior !== 'hover' && p.aqBehavior !== 'vertical_glide' && Math.random() < 0.16) {
                p.aqBehavior = 'hover';
                p.aqBehaviorTimer = 0.8 + Math.random() * 0.7;
              } else if (p.aqBehavior === 'hover' && p.aqBehaviorTimer > 0.6) {
                p.aqBehaviorTimer = 0.6;
              }
            }
          } else if (p.x > softR && p.vx > 0) {
            p.vx *= 0.84;
            if (p.x > softR + 6) {
              p.aqCruiseDir = -1;
              if (p.aqBehavior !== 'hover' && p.aqBehavior !== 'vertical_glide' && Math.random() < 0.16) {
                p.aqBehavior = 'hover';
                p.aqBehaviorTimer = 0.8 + Math.random() * 0.7;
              } else if (p.aqBehavior === 'hover' && p.aqBehaviorTimer > 0.6) {
                p.aqBehaviorTimer = 0.6;
              }
            }
          }
          if (p.y < softT && p.vy < 0) p.vy += ((softT - p.y) / 22) * 0.055 * aqDtScale;
          else if (p.y > softB && p.vy > 0) p.vy -= ((p.y - softB) / 22) * 0.055 * aqDtScale;
        } else {
          // Urgent nervous mode still steers cleanly off walls
          if (p.x < softL) p.vx += ((softL - p.x) / 30) * 0.095 * aqDtScale;
          else if (p.x > softR) p.vx -= ((p.x - softR) / 30) * 0.095 * aqDtScale;
          if (p.y < softT) p.vy += ((softT - p.y) / 24) * 0.075 * aqDtScale;
          else if (p.y > softB) p.vy -= ((p.y - softB) / 24) * 0.075 * aqDtScale;
          p.wanderAngle = Math.atan2(p.vy, p.vx);
        }

        // Smooth horizontal dispersion at round start (breaks up post-Clash clumps cleanly across the tank)
        if (!p.safe && p.aqSpreadTimer > 0 && typeof p.aqSpreadTargetX === 'number') {
          p.aqSpreadTimer = Math.max(0, p.aqSpreadTimer - dt);
          var spreadDx = p.aqSpreadTargetX - p.x;
          if (Math.abs(spreadDx) > 16) {
            var desiredSpreadVx = Math.max(-1.15, Math.min(1.15, spreadDx * 0.018));
            p.vx += (desiredSpreadVx - p.vx) * Math.min(1, 0.075 * aqDtScale);
            p.aqCruiseDir = spreadDx >= 0 ? 1 : -1;
          } else {
            p.aqSpreadTimer = 0;
          }
        }

        // Opsi 1 Aquarium Sekat Kaca: safe fish leap cleanly into upper zone;
        // unanswered fish glide gracefully down to staggered lower-tank depths (pre-diving during rolling, zero teleport!)
        var lowerLimSoft = WC_AQ_DIVIDER_Y + frSoft + 10;
        if (wcPhase === 'rolling' && !p.safe) {
          if (p.aqDiveDelay && p.aqDiveDelay > 0) {
            p.aqDiveDelay = Math.max(0, p.aqDiveDelay - dt);
          } else {
            var rollTargetY = (typeof p.aqDiveTargetY === 'number') ? p.aqDiveTargetY : (lowerLimSoft + 30);
            var rollDy = rollTargetY - p.y;
            if (rollDy > 5) {
              p.isResting = false;
              p.vy += Math.min(0.12, 0.045 + rollDy * 0.0008) * aqDtScale;
              if (p.vy > 1.35) p.vy = 1.35;
              p.wanderAngle = Math.atan2(p.vy, p.vx);
            }
          }
        } else if (useAqDivider) {
          if (p.safe) {
            p.aqInLowerZone = false;
            p.aqSpreadTimer = 0;
            if (!p.aqInSafeZone && p.y > WC_AQ_DIVIDER_Y - 14) {
              transitioningOut = true;
              p.isResting = false;
              p.vy -= 0.48 * aqDtScale;
            } else {
              p.aqInSafeZone = true;
            }
          } else {
            if (p.y >= lowerLimSoft) {
              p.aqInLowerZone = true;
            }
            var diveTargetY = (typeof p.aqDiveTargetY === 'number') ? p.aqDiveTargetY : (lowerLimSoft + 28);
            if (!p.aqInLowerZone) {
              // Smoothly glide down through divider instead of hard teleporting!
              transitioningOut = true;
              p.isResting = false;
              var diveDy = Math.max(12, diveTargetY - p.y);
              p.vy += Math.min(0.24, 0.12 + diveDy * 0.0011) * aqDtScale;
              p.wanderAngle = Math.atan2(p.vy, p.vx);
            } else if (p.y < diveTargetY - 6 && p.y < lowerLimSoft + 26) {
              // Gentle extra spread below the divider so fish don't cluster right under the glass
              p.vy += 0.065 * aqDtScale;
            }
          }
        }
      } else {
        p.moveStateTimer -= dt;
        if (p.moveStateTimer <= 0) {
          if (p.isResting) {
            p.isResting = false;
            p.moveStateTimer = 1.2 + Math.random() * 2.1;
            p.speedJitter = 0.85 + Math.random() * 0.4;
            p.wanderAngle += (Math.random() - 0.5) * 1.65;
            if (Math.random() < 0.25) p.orbitDir = -p.orbitDir;
          } else {
            p.isResting = !isNervousUnsafe && Math.random() < 0.58;
            p.moveStateTimer = p.isResting ? (0.65 + Math.random() * 1.05) : (1.1 + Math.random() * 1.8);
          }
        }
        if (isNervousUnsafe) p.isResting = false;

        var turnNoise = isNervousUnsafe ? 0.011 : 0.0045;
        p.wanderTurn += (Math.random() - 0.5) * turnNoise;
        var maxTurn = isNervousUnsafe ? 0.045 : 0.026;
        p.wanderTurn = Math.max(-maxTurn, Math.min(maxTurn, p.wanderTurn));
        p.wanderAngle += p.wanderTurn;

        var spdMult = p.isResting ? 0.16 : (isNervousUnsafe ? 1.38 : (p.speedJitter || 1));
        var targetVx = Math.cos(p.wanderAngle) * p.cruiseSpeed * spdMult;
        var targetVy = Math.sin(p.wanderAngle) * p.cruiseSpeed * spdMult;
        var steerEase = p.isResting ? 0.055 : (isNervousUnsafe ? 0.055 : 0.036);
        p.vx += (targetVx - p.vx) * steerEase;
        p.vy += (targetVy - p.vy) * steerEase;

        var dxOut = p.x - WC_CX;
        var dyOut = p.y - WC_CY;
        var distC = Math.hypot(dxOut, dyOut);
        var ux = distC >= 1 ? (dxOut / distC) : Math.cos(p.wanderAngle);
        var uy = distC >= 1 ? (dyOut / distC) : Math.sin(p.wanderAngle);

        if (useRingSep) {
          var maxRingR = Math.max(24, WC_ARENA_R - p.r - 10);
          if (p.safe) {
            // Safe players glide smoothly to outer perimeter ring (72%-90%) in mixed natural directions
            var innerSafeR = maxRingR * 0.72;
            var outerSafeR = maxRingR * 0.90;
            if (distC < innerSafeR) {
              transitioningOut = true;
              p.isResting = false;
              var pushOut = Math.min(0.11, (innerSafeR - distC) * 0.0022) + 0.028;
              p.vx += ux * pushOut;
              p.vy += uy * pushOut;
            } else if (distC > outerSafeR) {
              p.vx -= ux * 0.024;
              p.vy -= uy * 0.024;
            }
            if (!p.isResting) {
              var tangForce = 0.006 * p.orbitDir;
              p.vx += (-uy) * tangForce;
              p.vy += (ux) * tangForce;
            }
          } else {
            // Unanswered players stay grouped in center zone (scales gently with crowd size)
            var centerFrac = Math.min(0.56, 0.44 + unsafeCountRound * 0.008);
            var centerLim = maxRingR * centerFrac;
            if (distC > centerLim) {
              var pullIn = Math.min(0.09, (distC - centerLim) * 0.0018) + 0.018;
              p.vx -= ux * pullIn;
              p.vy -= uy * pullIn;
            }
          }
        } else if (distC > WC_ARENA_R * 0.65) {
          p.vx -= ux * 0.015;
          p.vy -= uy * 0.015;
        }
      }

      if (p.knockbackBoostTime > 0) {
        p.knockbackBoostTime = Math.max(0, p.knockbackBoostTime - dt);
        p.vx *= 0.925;
        p.vy *= 0.925;
        var kbSpd = Math.hypot(p.vx, p.vy);
        if (kbSpd > 5.6) {
          p.vx = (p.vx / kbSpd) * 5.6;
          p.vy = (p.vy / kbSpd) * 5.6;
        }
      } else {
        var maxCruise = (isAquariumNow && transitioningOut)
          ? (p.safe ? 3.4 : 2.15)
          : (transitioningOut ? 1.95 : (isNervousUnsafe ? 1.72 : 1.35));
        var curSpd = Math.hypot(p.vx, p.vy);
        if (curSpd > maxCruise) {
          p.vx = (p.vx / curSpd) * maxCruise;
          p.vy = (p.vy / curSpd) * maxCruise;
        }
      }
    } else if (wcPhase === 'clash') {
      if (p.clashHitCooldown > 0) p.clashHitCooldown = Math.max(0, p.clashHitCooldown - dt);
      var cElapsedNow = Math.max(0, now - wcClashStartTs);
      var windUpMs = isAquariumNow ? 850 : 420;
      var inWindUp = cElapsedNow < windUpMs;
      var chaseProg = Math.min(1, Math.max(0, (cElapsedNow - windUpMs) / Math.max(1, wcClashDurationMs - windUpMs)));
      if (p.safe) {
        if (inWindUp) {
          // Dramatic wind-up: Aquarium bettas hold flaring face-off (0.85s); Space blades coil outward (0.42s)
          if (p.clashTrail && p.clashTrail.length > 0) p.clashTrail.length = 0;
          if (isAquariumNow) {
            p.vx *= 0.84;
            p.vy *= 0.84;
            p.popScale = Math.max(p.popScale || 1, 1.06);
          } else {
            var wdx = p.x - WC_CX;
            var wdy = p.y - WC_CY;
            var wlen = Math.max(1, Math.hypot(wdx, wdy));
            p.vx = p.vx * 0.84 + (wdx / wlen) * 0.14;
            p.vy = p.vy * 0.84 + (wdy / wlen) * 0.14;
            p.popScale = Math.max(p.popScale || 1, 1.07);
          }
        } else if (isAquariumNow && p.clashHitCooldown > 0.12) {
          // Brief recoil coil after Hit #1 before re-dashing for Finisher KO!
          p.vx *= 0.90;
          p.vy *= 0.90;
        } else {
          if (!p.clashTrail) p.clashTrail = [];
          p.clashTrail.push({ x: p.x, y: p.y });
          if (p.clashTrail.length > 6) p.clashTrail.shift();
          // Readable dramatic pursuit (3.4 -> 9.6 px/frame) ramping into guaranteed physical intercept
          var targetL = null;
          var bestLD = Infinity;
          for (var ti = 0; ti < alive.length; ti++) {
            if (alive[ti].safe) continue;
            var td = Math.hypot(alive[ti].x - p.x, alive[ti].y - p.y);
            if (td < bestLD) { bestLD = td; targetL = alive[ti]; }
          }
          var maxHSpd = 3.4 + chaseProg * 6.2; // 3.4 -> 9.6 px/frame
          if (targetL) {
            var hdx = targetL.x - p.x;
            var hdy = targetL.y - p.y;
            var hlen = Math.max(1, Math.hypot(hdx, hdy));
            var steer = 0.11 + chaseProg * 0.27;
            var desVx = (hdx / hlen) * maxHSpd;
            var desVy = (hdy / hlen) * maxHSpd;
            p.vx += (desVx - p.vx) * steer;
            p.vy += (desVy - p.vy) * steer;
          } else {
            p.vx *= 0.94;
            p.vy *= 0.94;
          }
          var hSpd = Math.hypot(p.vx, p.vy);
          if (hSpd > maxHSpd) {
            p.vx = (p.vx / hSpd) * maxHSpd;
            p.vy = (p.vy / hSpd) * maxHSpd;
          }
        }
      } else {
        // Failed target dodges briskly early, then slows down so hunters cleanly catch & smash every target
        var maxLSpd = Math.max(0.85, 3.1 - chaseProg * 2.15);
        var nearH = null;
        var bestHD = Infinity;
        for (var hi = 0; hi < alive.length; hi++) {
          if (!alive[hi].safe) continue;
          var hd = Math.hypot(alive[hi].x - p.x, alive[hi].y - p.y);
          if (hd < bestHD) { bestHD = hd; nearH = alive[hi]; }
        }
        if (nearH && bestHD < 120 && chaseProg < 0.62) {
          var edx = p.x - nearH.x;
          var edy = p.y - nearH.y;
          var elen = Math.max(1, Math.hypot(edx, edy));
          p.vx += (edx / elen) * 0.24;
          p.vy += (edy / elen) * 0.24;
        } else {
          p.vx *= 0.93;
          p.vy *= 0.93;
        }
        var lSpd = Math.hypot(p.vx, p.vy);
        if (lSpd > maxLSpd) {
          p.vx = (p.vx / lSpd) * maxLSpd;
          p.vy = (p.vy / lSpd) * maxLSpd;
        }
      }
    } else {
      p.vx *= 0.96;
      p.vy *= 0.96;
    }

    var moveScale = isAquariumNow
      ? ((p.safe && !p.aqInSafeZone && useAqDivider) ? Math.min(2.5, Math.max(1, dt * 60)) : Math.min(1.8, Math.max(0.5, dt * 60)))
      : 1;
    p.x += p.vx * moveScale;
    p.y += p.vy * moveScale;

    if (isAquariumNow) {
      // Natural aquarium orientation with anti-flip cooldown, graceful vertical pitch & calm hover rhythm
      var pSpdAq = Math.hypot(p.vx, p.vy);
      p.aqSpeed = pSpdAq;
      var curFacing = (p.aqFacing >= 0) ? 1 : -1;
      var isUrgentFishAnim = (!p.safe) && ((wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0) || wcPhase === 'lag_grace');
      var isCombatOrUrgent = (wcPhase === 'clash') || isUrgentFishAnim;
      var canFlipCalm = (p.aqBehavior !== 'hover') && ((p.aqTurnCooldown || 0) <= 0);
      var turnThresh = isCombatOrUrgent ? 0.20 : 0.46;
      if (Math.abs(p.vx) > turnThresh && (p.vx * curFacing < 0) && (isCombatOrUrgent || canFlipCalm)) {
        p.aqFacing = p.vx >= 0 ? 1 : -1;
        if (!isCombatOrUrgent) p.aqTurnCooldown = 1.4 + Math.random() * 1.4;
      } else if (typeof p.aqFacing !== 'number') {
        p.aqFacing = p.vx >= 0 ? 1 : -1;
      }
      if (typeof p.aqTurnX !== 'number') p.aqTurnX = p.aqFacing;
      var turnLerp = isCombatOrUrgent ? 11.5 : 6.8;
      p.aqTurnX += (p.aqFacing - p.aqTurnX) * Math.min(1, dt * turnLerp);
      if (Math.abs(p.aqFacing - p.aqTurnX) < 0.02) p.aqTurnX = p.aqFacing;

      // Expressive pitch: Squid tilts steeply (±55°) for diagonal/vertical jet dives; Jellyfish & Seahorse stay gracefully upright!
      var pitchSpecObj = (p && p.id && typeof wcAqGetUserShowSpec === 'function') ? wcAqGetUserShowSpec(p.id, p) : null;
      var pitchSpecId = pitchSpecObj ? pitchSpecObj.id : '';
      var rawPitch;
      var maxPitchLim = 0.42;
      if (pitchSpecId === 'vip_squid_3d') {
        rawPitch = Math.atan2(p.vy, Math.abs(p.vx) + 0.32) * 0.92;
        maxPitchLim = 0.96; // ±55 degrees for true diagonal & steep squid jet-darts!
      } else if (typeof wcAqIsJellyfishSpecId === 'function' ? wcAqIsJellyfishSpecId(pitchSpecId) : (pitchSpecId === 'vip_sakura_jellyfish')) {
        rawPitch = (p.vx * 0.06);
        maxPitchLim = 0.14;
      } else if (pitchSpecId === 'vip_crystal_seahorse') {
        rawPitch = (p.vy / (Math.abs(p.vx) + 1.4)) * 0.24;
        maxPitchLim = 0.18;
      } else {
        rawPitch = (p.aqBehavior === 'hover' && !isCombatOrUrgent)
          ? 0
          : ((p.vy / (Math.abs(p.vx) + 0.95)) * 0.56);
      }
      var targPitch = Math.max(-maxPitchLim, Math.min(maxPitchLim, rawPitch));
      p.aqPitch = (typeof p.aqPitch === 'number' ? p.aqPitch : 0) + (targPitch - (p.aqPitch || 0)) * Math.min(1, dt * 6.5);

      var turnWhip = (1 - Math.abs(p.aqTurnX)) * 4.2;
      var burstWhip = (p.aqBurstTimer > 0) ? 3.8 : 0;
      var tailFreq = (wcPhase === 'clash')
        ? (p.safe ? 13.5 : 15.5)
        : (isUrgentFishAnim ? 12.5 : ((p.aqBehavior === 'hover') ? 2.2 : (2.6 + Math.min(7.5, pSpdAq * 3.4) + turnWhip + burstWhip)));
      if (typeof p.aqTailPhase !== 'number') p.aqTailPhase = wcAqHashId(p.id || p.name) * 0.17;
      p.aqTailPhase = (p.aqTailPhase + dt * tailFreq) % (Math.PI * 200);

      var pecFreq = (pSpdAq < 0.45) ? 9.4 : 4.8;
      if (typeof p.aqPecPhase !== 'number') p.aqPecPhase = wcAqHashId(p.id || p.name) * 0.31;
      p.aqPecPhase = (p.aqPecPhase + dt * pecFreq) % (Math.PI * 200);

      if (typeof p.aqBobPhase !== 'number') p.aqBobPhase = wcAqHashId(p.id || p.name) * 0.47;
      p.aqBobPhase = (p.aqBobPhase + dt * (1.85 + (wcAqHashId(p.id || p.name) % 5) * 0.20)) % (Math.PI * 200);

      // Fins streamline slightly when darting fast and unfurl gracefully while hovering/gliding
      var targSpread = (pSpdAq > 1.7) ? 0.85 : ((pSpdAq < 0.55) ? 1.07 : 0.98);
      if (typeof p.aqFinSpread !== 'number') p.aqFinSpread = 1.0;
      p.aqFinSpread += (targSpread - p.aqFinSpread) * Math.min(1, dt * 6.5);

      if (!aqLowPowerPhys && !aqNoAnimPhys) {
        if (!Array.isArray(p.aqTrail)) p.aqTrail = [];
        if (pSpdAq > 1.75) {
          p.aqTrail.push({ x: p.x - (p.aqFacing || 1) * (p.r * 0.7), y: p.y });
          if (p.aqTrail.length > 8) p.aqTrail.shift();
          if (Math.random() < 0.36 && wcAqState.fxBubbles.length < 75) {
            wcAqState.fxBubbles.push({
              x: p.x - (p.aqFacing || 1) * (p.r * 0.85),
              y: p.y + (Math.random() - 0.5) * 6,
              vx: -p.vx * 6,
              vy: -(14 + Math.random() * 14),
              r: 1.1 + Math.random() * 1.4,
              life: 0.65,
              maxLife: 0.65,
              tint: p.safe ? '#86efac' : '#bae6fd'
            });
          }
        } else if (p.aqTrail.length > 0) {
          p.aqTrail.shift();
        }

        // Periodic mouth breath bubble
        p.aqMouthTimer = (typeof p.aqMouthTimer === 'number' ? p.aqMouthTimer : 2.0) - dt;
        if (p.aqMouthTimer <= 0 && wcAqState.fxBubbles.length < 72) {
          var isUrgentFish = (!p.safe) && ((wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0) || wcPhase === 'lag_grace');
          p.aqMouthTimer = isUrgentFish ? (0.65 + Math.random() * 0.8) : (2.4 + Math.random() * 3.2);
          wcAqState.fxBubbles.push({
            x: p.x + (p.aqFacing || 1) * (p.r * 1.05),
            y: p.y + 1,
            vx: (p.aqFacing || 1) * 7,
            vy: -(22 + Math.random() * 14),
            r: 1.2 + Math.random() * 1.1,
            life: 1.35,
            maxLife: 1.35,
            tint: '#e0f2fe'
          });
        }

        // King Betta / 5x+ Emperor gold shimmer motes
        var isGoldFish = (aqTopWinId && String(p.id || '') === aqTopWinId) || (wcWinStreak.id && String(wcWinStreak.id) === String(p.id || '') && wcWinStreak.count >= 5);
        if (isGoldFish) {
          p.aqShimmerTimer = (typeof p.aqShimmerTimer === 'number' ? p.aqShimmerTimer : 0.2) - dt;
          if (p.aqShimmerTimer <= 0 && wcAqState.shimmers.length < 36) {
            p.aqShimmerTimer = 0.16;
            wcAqState.shimmers.push({
              x: p.x - (p.aqFacing || 1) * (p.r * 0.85) + (Math.random() - 0.5) * 10,
              y: p.y + (Math.random() - 0.5) * 12,
              vx: -(p.aqFacing || 1) * 12,
              vy: -6 + (Math.random() - 0.5) * 10,
              size: 2.6 + Math.random() * 2.1,
              life: 0.65,
              maxLife: 0.65
            });
          }
        }
      }

      // Rectangular glass aquarium wall reflection + Opsi 1 glass divider clamp (extra margin for VIP/long-tail fish so fins never clip)
      var frAq = wcAqGetFishRadius(p.r);
      var vipSpecPad = (typeof wcAqGetUserShowSpec === 'function' && p.id) ? wcAqGetUserShowSpec(p.id, p) : null;
      var xWallPad = vipSpecPad ? ((vipSpecPad.isVipExclusive || vipSpecPad.isVipCustom) ? 34 : 24) : 20;
      var minXA = WC_AQ_TANK.x + frAq + xWallPad;
      var maxXA = WC_AQ_TANK.x + WC_AQ_TANK.w - frAq - xWallPad;
      var minYA = WC_AQ_WATER_TOP + frAq + 9;
      var maxYA = WC_AQ_SAND_Y - frAq - 12;
      if (useAqDivider) {
        if (p.safe) {
          var safeBotLim = Math.max(minYA + 6, WC_AQ_DIVIDER_Y - frAq - 9);
          if (p.y <= safeBotLim) p.aqInSafeZone = true;
          if (p.aqInSafeZone) maxYA = safeBotLim;
        } else {
          var lowerTopLim = Math.min(maxYA - 6, WC_AQ_DIVIDER_Y + frAq + 9);
          if (p.y >= lowerTopLim) p.aqInLowerZone = true;
          if (p.aqInLowerZone) minYA = lowerTopLim;
        }
      }
      if (p.x < minXA) { p.x = minXA; p.vx = Math.abs(p.vx) * 0.25; p.aqCruiseDir = 1; p.wanderAngle = Math.atan2(p.vy, p.vx); }
      if (p.x > maxXA) { p.x = maxXA; p.vx = -Math.abs(p.vx) * 0.25; p.aqCruiseDir = -1; p.wanderAngle = Math.atan2(p.vy, p.vx); }
      if (p.y < minYA) { p.y = minYA; p.vy = Math.abs(p.vy) * 0.25; p.aqVertDir = 1; p.wanderAngle = Math.atan2(p.vy, p.vx); }
      if (p.y > maxYA) { p.y = maxYA; p.vy = -Math.abs(p.vy) * 0.25; p.aqVertDir = -1; p.wanderAngle = Math.atan2(p.vy, p.vx); }
    } else {
      // Soft circular wall reflection
      var dFromC = Math.hypot(p.x - WC_CX, p.y - WC_CY);
      var maxD = WC_ARENA_R - p.r - 6;
      if (dFromC > maxD) {
        var nxW = (p.x - WC_CX) / dFromC;
        var nyW = (p.y - WC_CY) / dFromC;
        p.x = WC_CX + nxW * maxD;
        p.y = WC_CY + nyW * maxD;
        var dotW = p.vx * nxW + p.vy * nyW;
        if (dotW > 0) {
          p.vx -= 1.65 * dotW * nxW;
          p.vy -= 1.65 * dotW * nyW;
          p.wanderAngle = Math.atan2(p.vy, p.vx);
          if (dotW > 0.38) {
            p.squash = Math.min(0.16, Math.max(p.squash || 0, dotW * 0.055));
            p.squashAngle = Math.atan2(nyW, nxW);
          }
        }
      }
    }

    p.popScale += (1 - p.popScale) * 0.14;
    if (p.squash) {
      p.squash *= 0.80;
      if (p.squash < 0.004) p.squash = 0;
    }
    if (p.bumpFlash > 0) p.bumpFlash = Math.max(0, p.bumpFlash - dt);
    if (p.bumpCd > 0) p.bumpCd = Math.max(0, p.bumpCd - dt);
    if (p.dupShakeTime > 0) p.dupShakeTime = Math.max(0, p.dupShakeTime - dt);
    if (p.safeFlashTime > 0) p.safeFlashTime = Math.max(0, p.safeFlashTime - dt);
    if (p.chatBubble) {
      p.chatBubble.age += dt;
      if (p.chatBubble.age >= p.chatBubble.ttl) p.chatBubble = null;
    }
  }

  // Exclusive VIP Ranged Clash Attacks (Eastern Dragon Fireball + Fire Breath, Squid Ink Blast)
  if (wcPhase === 'clash' && isAquariumNow && !isAqHitStop && typeof wcAqGetVipAttackStyle === 'function') {
    var vipClashElapsed = now - wcClashStartTs;
    if (vipClashElapsed >= 850) {
      for (var vhIdx = 0; vhIdx < alive.length; vhIdx++) {
        var vh = alive[vhIdx];
        if (!vh.alive || !vh.safe || vh.clashHitCooldown > 0) continue;
        var vipStyle = wcAqGetVipAttackStyle(vh);
        if (vipStyle !== 'dragon_fire' && vipStyle !== 'squid_ink') continue;

        var bestV = null;
        var bestD = Infinity;
        for (var vvIdx = 0; vvIdx < alive.length; vvIdx++) {
          var vv = alive[vvIdx];
          if (!vv.alive || vv.safe || vv.clashHitCooldown > 0) continue;
          var vd = Math.hypot(vv.x - vh.x, vv.y - vh.y);
          if (vd < bestD) { bestD = vd; bestV = vv; }
        }
        if (!bestV) continue;

        var vHitsLeft = (vipClashElapsed > wcClashDurationMs * 0.78) ? 1 : (bestV.clashHitsLeft || 1);
        var vdx = bestV.x - vh.x;
        var vdy = bestV.y - vh.y;
        var vlen = Math.max(1, bestD);

        if (vipStyle === 'dragon_fire') {
          if (vHitsLeft > 1 && bestD <= 132 && typeof wcAqSpawnVipProjectile === 'function') {
            // HIT #1 — DRAGON GOLDEN FIREBALL LAUNCH!
            vh.aqFacing = vdx >= 0 ? 1 : -1;
            vh.clashHitCooldown = 0.54;
            bestV.clashHitCooldown = 0.56;
            vh.aqPearlFiredUntil = now + 480;
            vh.popScale = 1.24;
            vh.vx = -(vdx / vlen) * 2.4;
            vh.vy = -(vdy / vlen) * 2.4;
            wcAqSpawnVipProjectile(vh, bestV, 'fireball', function(v, h, ix, iy) {
              v.clashHitsLeft = 1;
              v.aqDazed = true;
              v.popScale = 1.28;
              v.squash = 0.25;
              var kdx = v.x - (h ? h.x : ix), kdy = v.y - (h ? h.y : iy);
              var klen = Math.max(1, Math.hypot(kdx, kdy));
              v.vx = (kdx / klen) * 5.0;
              v.vy = (kdy / klen) * 5.0;
              v.aqFacing = kdx >= 0 ? -1 : 1;
              wcAqState.hitStop = 0.030;
              wcAqState.shake = Math.max(wcAqState.shake || 0, 5.0);
              wcAqState.surfaceSlosh = Math.min(10, (wcAqState.surfaceSlosh || 0) + 3.6);
              wcAqSpawnScuffle(ix, iy, '#f97316', false);
              wcAqSpawnSplash(ix, iy, '#fef08a', 12, false);
              wcAqSpawnFloatTag(ix, iy - 14, 'BOLA API!', '#dc2626', '#fef08a');
              if (window.sounds && typeof window.sounds.playWordClashAquariumBite === 'function') {
                window.sounds.playWordClashAquariumBite();
              }
            });
          } else if (vHitsLeft <= 1 && bestD <= 94 && typeof wcAqSpawnVipFlameBreath === 'function') {
            // HIT #2 / FINISHER — DRAGON 3D FIRE BREATH CONE KO!
            vh.aqFacing = vdx >= 0 ? 1 : -1;
            vh.clashHitCooldown = 0.46;
            vh.aqBreathUntil = now + 440;
            vh.popScale = 1.38;
            vh.vx *= 0.25;
            vh.vy *= 0.25;
            wcAqSpawnVipFlameBreath(vh, bestV);
            wcAqSpawnSplash(bestV.x, bestV.y, '#f97316', 14, true);
            bestV._aqFinisherBig = true;
            bestV._aqFinisherTag = 'SEMBUR KO!';
            wcShatterPlayer(bestV);
          }
        } else if (vipStyle === 'squid_ink') {
          if (vHitsLeft > 1 && bestD <= 118 && typeof wcAqSpawnVipProjectile === 'function') {
            // HIT #1 — SQUID INK BLAST!
            vh.aqFacing = vdx >= 0 ? 1 : -1;
            vh.clashHitCooldown = 0.52;
            bestV.clashHitCooldown = 0.54;
            vh.popScale = 1.22;
            vh.vx = -(vdx / vlen) * 2.2;
            vh.vy = -(vdy / vlen) * 2.2;
            wcAqSpawnVipProjectile(vh, bestV, 'ink', function(v, h, ix, iy) {
              v.clashHitsLeft = 1;
              v.aqDazed = true;
              v.popScale = 1.24;
              v.squash = 0.22;
              var kdx = v.x - (h ? h.x : ix), kdy = v.y - (h ? h.y : iy);
              var klen = Math.max(1, Math.hypot(kdx, kdy));
              v.vx = (kdx / klen) * 4.6;
              v.vy = (kdy / klen) * 4.6;
              v.aqFacing = kdx >= 0 ? -1 : 1;
              wcAqState.hitStop = 0.026;
              wcAqState.shake = Math.max(wcAqState.shake || 0, 4.2);
              wcAqState.surfaceSlosh = Math.min(10, (wcAqState.surfaceSlosh || 0) + 3.0);
              if (typeof wcAqSpawnVipInkCloud === 'function') wcAqSpawnVipInkCloud(ix, iy, false);
              wcAqSpawnSplash(ix, iy, '#25f4ee', 8, false);
              wcAqSpawnFloatTag(ix, iy - 14, 'TINTA!', '#0f172a', '#25f4ee');
              if (window.sounds && typeof window.sounds.playWordClashAquariumBite === 'function') {
                window.sounds.playWordClashAquariumBite();
              }
            });
          } else if (vHitsLeft <= 1 && bestD <= 78) {
            // HIT #2 / FINISHER — SQUID INK CLOUD KO!
            vh.aqFacing = vdx >= 0 ? 1 : -1;
            vh.clashHitCooldown = 0.44;
            vh.popScale = 1.34;
            vh.vx *= 0.28;
            vh.vy *= 0.28;
            if (typeof wcAqSpawnVipInkCloud === 'function') wcAqSpawnVipInkCloud(bestV.x, bestV.y, true);
            bestV._aqFinisherBig = true;
            bestV._aqFinisherTag = 'TINTA KO!';
            wcShatterPlayer(bestV);
          }
        }
      }
    }
  }

  // Soft damped circle-circle collisions (bounce ONLY when approaching, vn < 0)
  var useDuoClassicPodNow = (typeof wcDuoUseClassicTwinPod === 'function') && wcDuoUseClassicTwinPod();
  for (var aIdx = 0; !isAqHitStop && aIdx < alive.length; aIdx++) {
    var a = alive[aIdx];
    if (useDuoClassicPodNow && typeof wcDuoIsClassicPodFollower === 'function' && wcDuoIsClassicPodFollower(a)) continue;
    for (var bIdx = aIdx + 1; bIdx < alive.length; bIdx++) {
      var b = alive[bIdx];
      if (useDuoClassicPodNow && typeof wcDuoIsClassicPodFollower === 'function' && wcDuoIsClassicPodFollower(b)) continue;
      if (useAqDivider && (a.safe !== b.safe) && ((a.safe && !a.aqInSafeZone) || (b.safe && !b.aqInSafeZone))) continue;
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var dist = Math.hypot(dx, dy);
      var minDist = isAquariumNow && wcPhase !== 'clash'
        ? (wcAqGetFishRadius(a.r) + wcAqGetFishRadius(b.r) + 14)
        : (useDuoClassicPodNow
          ? ((a.r + b.r) * 1.48 + (wcPhase === 'clash' ? 6 : 12))
          : (a.r + b.r + (wcPhase === 'clash' ? 6 : 12)));
      if (dist < minDist) {
        var nx, ny;
        if (dist < 0.5) {
          var sepAng = (aIdx * 2.39996) + (bIdx * 1.17);
          nx = Math.cos(sepAng);
          ny = Math.sin(sepAng);
          dist = 0.5;
        } else {
          nx = dx / dist;
          ny = dy / dist;
        }
        var overlap = (minDist - dist) * (isAquariumNow && wcPhase !== 'clash' ? 0.34 : 0.24);
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        // Physical hunter-target collision (Aquarium: 3-stage 2-hit Patuk/Gelut -> Seruduk KO; Space: instant KO)
        if (wcPhase === 'clash' && a.alive && b.alive && a.safe !== b.safe) {
          var cNowElapsed = now - wcClashStartTs;
          var reqWindUp = isAquariumNow ? 850 : 420;
          if (cNowElapsed >= reqWindUp) {
            var hunter = a.safe ? a : b;
            var victim = a.safe ? b : a;
            var midX = (a.x + b.x) * 0.5;
            var midY = (a.y + b.y) * 0.5;

            if (isAquariumNow) {
              if (hunter.clashHitCooldown > 0 || victim.clashHitCooldown > 0) continue;
              // Final 22% of Clash window turns remaining hits into crisp Finishers so nobody times out
              var hitsLeft = (cNowElapsed > wcClashDurationMs * 0.78) ? 1 : (victim.clashHitsLeft || 1);
              var hunterStreak = (wcWinStreak.id && String(wcWinStreak.id) === String(hunter.id)) ? (wcWinStreak.count || 0) : 0;
              var hunterPal = wcAqGetBettaPalette(hunter, hunterStreak);
              var hunterVipStyle = (typeof wcAqGetVipAttackStyle === 'function') ? wcAqGetVipAttackStyle(hunter) : '';

              if (hitsLeft > 1) {
                // HIT #1 — PATUK! / GELUT PUSARAN GELEMBUNG (rebound before Finisher!)
                victim.clashHitsLeft = 1;
                victim.aqDazed = true;
                victim.clashHitCooldown = 0.52;
                hunter.clashHitCooldown = 0.42;
                hunter.popScale = 1.28;
                victim.popScale = 1.26;
                hunter.squash = 0.22;
                victim.squash = 0.24;

                var bdx = victim.x - hunter.x;
                var bdy = victim.y - hunter.y;
                var blen = Math.max(1, Math.hypot(bdx, bdy));
                hunter.vx = -(bdx / blen) * 4.2;
                hunter.vy = -(bdy / blen) * 4.2;
                victim.vx = (bdx / blen) * 4.8;
                victim.vy = (bdy / blen) * 4.8;
                hunter.aqFacing = bdx >= 0 ? 1 : -1;
                victim.aqFacing = bdx >= 0 ? -1 : 1;

                var biteWords = ['PATUK!', 'SAMBAR!', 'NGEDOK!', 'JEDOR!'];
                var biteWord = biteWords[(wcAqState.biteTagIdx || 0) % biteWords.length];
                wcAqState.biteTagIdx = ((wcAqState.biteTagIdx || 0) + 1) % biteWords.length;
                var tagBg = '#f59e0b';
                var tagFg = '#1c140d';
                var splashCol = hunterPal.finTip;
                if (hunterVipStyle === 'puffer_puff') {
                  biteWord = 'BUNTAL PUFF!';
                  tagBg = '#b45309';
                  tagFg = '#fef9c3';
                  splashCol = '#fff9e6';
                } else if (hunterVipStyle === 'dragon_fire') {
                  biteWord = 'BOLA API!';
                  tagBg = '#dc2626';
                  tagFg = '#fef08a';
                  splashCol = '#f97316';
                } else if (hunterVipStyle === 'squid_ink') {
                  biteWord = 'TINTA!';
                  tagBg = '#0f172a';
                  tagFg = '#25f4ee';
                  splashCol = '#25f4ee';
                  if (typeof wcAqSpawnVipInkCloud === 'function') wcAqSpawnVipInkCloud(midX, midY, false);
                }

                wcAqState.hitStop = 0.032;
                wcAqState.shake = Math.max(wcAqState.shake || 0, 4.4);
                wcAqState.surfaceSlosh = Math.min(10, (wcAqState.surfaceSlosh || 0) + 3.4);
                wcAqSpawnScuffle(midX, midY, hunterPal.finMid, false);
                wcAqSpawnSplash(midX, midY, splashCol, 10, false);
                wcAqSpawnFloatTag(midX, midY - 14, biteWord, tagBg, tagFg);
                if (window.sounds && typeof window.sounds.playWordClashAquariumBite === 'function') {
                  window.sounds.playWordClashAquariumBite();
                }
                continue;
              } else {
                // HIT #2 / FINISHER — SERUDUK KO!
                var remUnsafeCnt = 0;
                for (var rui = 0; rui < alive.length; rui++) {
                  if (alive[rui].alive && !alive[rui].safe) remUnsafeCnt++;
                }
                var isFinalOrKing = (remUnsafeCnt <= 1) || (hunterStreak >= 4);
                victim._aqFinisherBig = isFinalOrKing;
                victim._aqFinisherTag = isFinalOrKing ? 'SERUDUK KO!' : 'KO!';
                if (hunterVipStyle === 'puffer_puff') {
                  victim._aqFinisherBig = true;
                  victim._aqFinisherTag = 'DURI KO!';
                } else if (hunterVipStyle === 'dragon_fire') {
                  hunter.aqBreathUntil = now + 440;
                  if (typeof wcAqSpawnVipFlameBreath === 'function') wcAqSpawnVipFlameBreath(hunter, victim);
                  victim._aqFinisherBig = true;
                  victim._aqFinisherTag = 'SEMBUR KO!';
                } else if (hunterVipStyle === 'squid_ink') {
                  if (typeof wcAqSpawnVipInkCloud === 'function') wcAqSpawnVipInkCloud(victim.x, victim.y, true);
                  victim._aqFinisherBig = true;
                  victim._aqFinisherTag = 'TINTA KO!';
                }
                hunter.popScale = 1.36;
                hunter.vx *= 0.30;
                hunter.vy *= 0.30;
                wcShatterPlayer(victim);
                continue;
              }
            }

            hunter.popScale = 1.32;
            // Subtle crisp recoil so hunter feels impactful then immediately locks next target
            hunter.vx *= 0.35;
            hunter.vy *= 0.35;
            wcSpawnBurst(midX, midY, '#fde047', 10, 5.2);
            wcShatterPlayer(victim);
            continue;
          }
        }

        var rvx = b.vx - a.vx;
        var rvy = b.vy - a.vy;
        var vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          var impactSpd = Math.abs(vn);
          var restitution = (wcPhase === 'clash') ? 0.82 : (isAquariumNow ? 0.14 : 0.52);
          var jImp = -(1 + restitution) * vn * 0.5;
          a.vx -= jImp * nx;
          a.vy -= jImp * ny;
          b.vx += jImp * nx;
          b.vy += jImp * ny;
          // Nudge resting avatars awake naturally when bumped
          if (impactSpd > 0.25) {
            a.isResting = false;
            b.isResting = false;
            var bumpAng = Math.atan2(ny, nx);
            var sqAmt = Math.min(0.24, 0.055 + impactSpd * 0.072);
            if (sqAmt > (a.squash || 0)) { a.squash = sqAmt; a.squashAngle = bumpAng; }
            if (sqAmt > (b.squash || 0)) { b.squash = sqAmt; b.squashAngle = bumpAng; }
          }
          if (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'lobby' || wcPhase === 'rolling') {
            a.wanderAngle = Math.atan2(a.vy, a.vx);
            b.wanderAngle = Math.atan2(b.vy, b.vx);
            if (impactSpd > 0.36 && !(a.bumpCd > 0) && !(b.bumpCd > 0)) {
              a.bumpCd = 0.24;
              b.bumpCd = 0.24;
              a.bumpFlash = 0.22;
              b.bumpFlash = 0.22;
              var cxB = (a.x + b.x) * 0.5;
              var cyB = (a.y + b.y) * 0.5;
              var isHardBump = impactSpd > 1.15;
              if (!document.body.classList.contains('low-power-mode')) {
                wcSpawnBurst(cxB, cyB, isHardBump ? '#fde047' : '#ffffff', isHardBump ? 4 : 2, isHardBump ? 2.6 : 1.7);
                wcShockwaves.push({
                  x: cxB, y: cyB,
                  r: 3, maxR: isHardBump ? 22 : 14,
                  alpha: isHardBump ? 0.65 : 0.45,
                  color: isHardBump ? '#fde047' : '#ffffff',
                  thin: true
                });
              }
              if (impactSpd > 0.72 && window.sounds && typeof window.sounds.playWordClashBump === 'function') {
                window.sounds.playWordClashBump(Math.min(1, impactSpd / 2.2));
              }
            }
          } else if (wcPhase === 'clash' && a.alive && b.alive && impactSpd > 2.2) {
            wcSpawnBurst((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, '#fde047', 4, 2.8);
          }
        }
      }
    }
  }
  if (useDuoClassicPodNow && typeof wcDuoSyncClassicPodFollowers === 'function') {
    wcDuoSyncClassicPodFollowers();
  }

  // Sync HiDPI backing-store resolution using cached rect (zero per-frame layout reflow!)
  var isLowPowerMode = document.body.classList.contains('low-power-mode');
  if ((wcCanvasRectFrame % 30) === 0) {
    var cRect = (typeof canvas.getBoundingClientRect === 'function') ? canvas.getBoundingClientRect() : null;
    if (cRect && cRect.width >= 100 && cRect.height >= 100) {
      wcCanvasCssW = cRect.width;
      wcCanvasCssH = cRect.height;
    }
  }
  wcCanvasRectFrame = (wcCanvasRectFrame + 1) % 30;
  var rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 2;
  var dpr = isLowPowerMode ? Math.min(2, Math.max(1.5, rawDpr)) : Math.min(3, Math.max(2, rawDpr));
  var targetW = Math.round(wcCanvasCssW * dpr);
  var targetH = Math.round(wcCanvasCssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  var isAquariumRender = wcIsAquariumTheme();
  var logicalW = isAquariumRender ? wcAqSyncTankBounds() : WC_CANVAS_W;
  var uScale = Math.min(targetW / logicalW, targetH / WC_CANVAS_H);
  var offX = (targetW - logicalW * uScale) * 0.5;
  var offY = (targetH - WC_CANVAS_H * uScale) * 0.5;

  // Render Canvas at native DPR
  if (typeof ctx.setTransform === 'function') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.setTransform(uScale, 0, 0, uScale, offX, offY);
  } else {
    ctx.clearRect(0, 0, logicalW, WC_CANVAS_H);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = isLowPowerMode ? 'medium' : 'high';

  var isLightTheme = document.body.classList.contains('theme-sepia');
  var isWarnRing = (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0);
  var isLagRing = (wcPhase === 'lag_grace');
  var warnPulse = (isWarnRing || isLagRing) ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.014))) : 0;

  var noAnimFloor = document.body.classList.contains('no-animations');
  var isClashRing = (wcPhase === 'clash');

  if (isAquariumRender) {
    if (arenaBoxEl) {
      arenaBoxEl.classList.add('is-aquarium-arena');
      arenaBoxEl.classList.remove('is-space-arena');
    }
    var isAqAnticipation = isClashRing && ((now - wcClashStartTs) < 850);
    wcAqStepFx(dt, now, isLowPowerMode, noAnimFloor, isWarnRing, isClashRing);

    ctx.save();
    if (!noAnimFloor && wcAqState.shake > 0.1) {
      ctx.translate((Math.random() - 0.5) * wcAqState.shake, (Math.random() - 0.5) * wcAqState.shake);
    }

    // Clipped Square Rounded Aquarium Interior
    ctx.save();
    wcAqRoundRectPath(ctx, WC_AQ_TANK.x, WC_AQ_TANK.y, WC_AQ_TANK.w, WC_AQ_TANK.h, WC_AQ_TANK.r);
    ctx.clip();

    wcAqDrawBackground(ctx, now, isLightTheme, isLowPowerMode, noAnimFloor, isWarnRing, isLagRing, isClashRing, isAqAnticipation, alive);

    var isActiveRoundAq = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');
    var isUrgentWindowAq = (wcPhase === 'lag_grace' || wcPhase === 'clash' || (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0));
    var isPanicWindowAq = (!wcPaused && (wcPhase === 'lag_grace' || (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 3.0)));
    var topWinIdAq = wcGetTopWinsLeaderId();
    var activeStreakIdAq = (wcWinStreak.id && wcWinStreak.count >= 1) ? String(wcWinStreak.id) : '';
    var activeStreakValAq = activeStreakIdAq ? wcWinStreak.count : 0;

    var renderListAq = alive.length > 1
      ? alive.slice().sort(function(a, b) {
          var aKing = !!(topWinIdAq && String(a.id) === topWinIdAq);
          var bKing = !!(topWinIdAq && String(b.id) === topWinIdAq);
          var za = (typeof wcAqGetFishDepth === 'function') ? wcAqGetFishDepth(a, alive.length, aKing) : 1.0;
          var zb = (typeof wcAqGetFishDepth === 'function') ? wcAqGetFishDepth(b, alive.length, bKing) : 1.0;
          var sa = (a.safe ? 4 : 0) + (aKing ? 2 : 0) + za;
          var sb = (b.safe ? 4 : 0) + (bKing ? 2 : 0) + zb;
          return sa - sb;
        })
      : alive;

    if (typeof wcDuoApplyPartnerCohesion === 'function') wcDuoApplyPartnerCohesion(dt);
    if (typeof wcDuoDrawTethers === 'function') wcDuoDrawTethers(ctx, now, isLightTheme, isLowPowerMode);

    for (var api = 0; api < renderListAq.length; api++) {
      var apl = renderListAq[api];
      var aplIdStr = String(apl.id || '');
      var aIsKing = !!(topWinIdAq && aplIdStr === topWinIdAq);
      var aStreak = (activeStreakIdAq && aplIdStr === activeStreakIdAq) ? activeStreakValAq : 0;
      var aIsSafe = isActiveRoundAq && apl.safe;
      var aIsDanger = isActiveRoundAq && !apl.safe;
      var aShakeX = apl.dupShakeTime > 0 ? Math.sin(apl.dupShakeTime * 58) * 5.5 : 0;
      var aPanicX = (aIsDanger && isPanicWindowAq && !isLowPowerMode) ? Math.sin(now * 0.048 + api * 2.1) * 1.1 : 0;
      var aPanicY = (aIsDanger && isPanicWindowAq && !isLowPowerMode) ? Math.cos(now * 0.043 + api * 1.7) * 0.9 : 0;
      var aBobY = (!isLowPowerMode && !noAnimFloor && wcPhase !== 'clash') ? Math.sin(now * 0.0032 + (apl.bobPhase || 0)) * 1.4 : 0;
      wcAqDrawBettaFish(
        ctx, apl,
        apl.x + aShakeX + aPanicX,
        apl.y + aPanicY + aBobY,
        apl.r, aIsKing, aStreak, aIsSafe, aIsDanger,
        isUrgentWindowAq, isPanicWindowAq, isAqAnticipation,
        now, isLightTheme, isLowPowerMode, noAnimFloor, false
      );
    }

    if (typeof wcDuoDrawAquariumShieldDomes === 'function') {
      wcDuoDrawAquariumShieldDomes(ctx, now, isLightTheme, isLowPowerMode);
    }
    if (typeof wcDuoDrawAquariumTwinBubbles === 'function') {
      wcDuoDrawAquariumTwinBubbles(ctx, now, isLightTheme, isLowPowerMode);
    }

    if (typeof wcAqStepAndDrawVipShowcase === 'function') {
      wcAqStepAndDrawVipShowcase(ctx, dt, now, renderListAq.length, isLightTheme, isLowPowerMode, noAnimFloor);
    }

    wcAqDrawForeground(ctx, now, isLightTheme, isLowPowerMode, noAnimFloor, isWarnRing, isLagRing, isClashRing);
    if (typeof wcDuoDrawShieldFx === 'function') {
      wcDuoDrawShieldFx(ctx, now, isLightTheme, dt);
    }
    ctx.restore(); // end tank clip

    wcAqDrawTankBorder(ctx, now, isLightTheme, isWarnRing, isLagRing, isClashRing);
    ctx.restore(); // end tank shake

    // Topmost speech bubbles over aquarium
    var aqBubbleItems = [];
    for (var abi = 0; abi < renderListAq.length; abi++) {
      var abPl = renderListAq[abi];
      if (!abPl || !abPl.alive || !abPl.chatBubble) continue;
      var abShakeX = abPl.dupShakeTime > 0 ? Math.sin(abPl.dupShakeTime * 58) * 5.5 : 0;
      var abRad = wcAqGetFishRadius(abPl.r);
      var abIsKing = !!(topWinIdAq && String(abPl.id || '') === topWinIdAq);
      aqBubbleItems.push({
        pl: abPl,
        x: abPl.x + abShakeX,
        y: abPl.y,
        rad: abRad,
        isKing: abIsKing,
        createdAt: abPl.chatBubble.createdAt || 0
      });
    }
    if (aqBubbleItems.length > 1) {
      aqBubbleItems.sort(function(a, b) { return a.createdAt - b.createdAt; });
    }
    for (var dbi = 0; dbi < aqBubbleItems.length; dbi++) {
      var dbiObj = aqBubbleItems[dbi];
      wcDrawPlayerSpeechBubble(ctx, dbiObj.pl, dbiObj.x, dbiObj.y, dbiObj.rad, dbiObj.isKing, isLightTheme);
    }
    return;
  }

  if (arenaBoxEl) arenaBoxEl.classList.remove('is-aquarium-arena');
  ctx.save();

  // Seamless circular arena floor disc + soft ambient drop shadow (replaces square outer box border)
  var isSpaceThemeActive = (wcSettings.arenaTheme || 'space') !== 'off';
  ctx.save();
  ctx.beginPath();
  ctx.arc(WC_CX, WC_CY + 5, WC_ARENA_R, 0, Math.PI * 2);
  ctx.fillStyle = isLightTheme ? 'rgba(58, 43, 28, 0.16)' : 'rgba(0, 0, 0, 0.42)';
  ctx.fill();
  var discGrad = ctx.createRadialGradient(WC_CX, WC_CY - 28, 18, WC_CX, WC_CY, WC_ARENA_R);
  if (isLightTheme) {
    discGrad.addColorStop(0, isSpaceThemeActive ? 'rgba(232, 220, 200, 0.90)' : 'rgba(243, 235, 220, 0.92)');
    discGrad.addColorStop(1, isSpaceThemeActive ? 'rgba(186, 170, 146, 0.88)' : 'rgba(218, 204, 180, 0.90)');
  } else if (isSpaceThemeActive) {
    discGrad.addColorStop(0, 'rgba(22, 34, 60, 0.88)');
    discGrad.addColorStop(1, 'rgba(10, 15, 30, 0.92)');
  } else {
    discGrad.addColorStop(0, 'rgba(22, 34, 30, 0.84)');
    discGrad.addColorStop(1, 'rgba(11, 18, 18, 0.90)');
  }
  ctx.beginPath();
  ctx.arc(WC_CX, WC_CY, WC_ARENA_R, 0, Math.PI * 2);
  ctx.fillStyle = discGrad;
  ctx.fill();
  ctx.restore();

  var drewSpaceFloor = wcDrawSpaceArenaFloor(ctx, now, dt, isLightTheme, isLowPowerMode, noAnimFloor, isWarnRing, isLagRing, useRingSep);
  if (arenaBoxEl) arenaBoxEl.classList.toggle('is-space-arena', drewSpaceFloor);
  ctx.strokeStyle = isClashRing
    ? 'rgba(254, 44, 85, 0.88)'
    : (isLagRing
      ? ('rgba(249, 115, 22, ' + warnPulse.toFixed(2) + ')')
      : (isWarnRing
        ? ('rgba(254, 44, 85, ' + warnPulse.toFixed(2) + ')')
        : (isLightTheme ? 'rgba(66, 52, 40, 0.18)' : (drewSpaceFloor ? 'rgba(226, 232, 240, 0.14)' : 'rgba(255, 255, 255, 0.09)'))));
  ctx.lineWidth = (isClashRing || isWarnRing || isLagRing) ? 4.2 : 2.2;
  ctx.beginPath();
  ctx.arc(WC_CX, WC_CY, WC_ARENA_R, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  if (drewSpaceFloor && typeof ctx.setLineDash === 'function') {
    ctx.setLineDash([6, 8]);
    if (!noAnimFloor) ctx.lineDashOffset = -(now * (isClashRing ? 0.025 : 0.008));
  }
  ctx.strokeStyle = isClashRing
    ? 'rgba(254, 44, 85, 0.32)'
    : (isLightTheme ? 'rgba(28,20,13,0.18)' : (drewSpaceFloor ? 'rgba(226,232,240,0.12)' : 'rgba(255,255,255,0.045)'));
  ctx.lineWidth = drewSpaceFloor ? 1.2 : 1;
  ctx.beginPath();
  ctx.arc(WC_CX, WC_CY, WC_ARENA_R * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ambient motion + watermark when arena is empty (keeps live canvas alive without static frame)
  if (alive.length === 0) {
    var noAnim = document.body.classList.contains('no-animations');
    if (!noAnim) {
      // 2 gentle expanding ripples from center
      for (var ri = 0; ri < 2; ri++) {
        var rp = ((now * 0.00024) + ri * 0.5) % 1;
        var rr = WC_ARENA_R * (0.14 + rp * 0.84);
        var ra = Math.sin(rp * Math.PI) * (isLightTheme ? 0.18 : 0.16);
        ctx.strokeStyle = isLightTheme
          ? ('rgba(180,83,9,' + ra.toFixed(3) + ')')
          : ('rgba(245,158,11,' + ra.toFixed(3) + ')');
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(WC_CX, WC_CY, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 2 slow rotating warm amber accent arcs along the outer arena ring
      var arcRot = now * 0.00045;
      ctx.strokeStyle = isLightTheme ? 'rgba(180,83,9,0.42)' : 'rgba(245,158,11,0.46)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (var ai = 0; ai < 2; ai++) {
        var aSt = arcRot + ai * Math.PI;
        ctx.beginPath();
        ctx.arc(WC_CX, WC_CY, WC_ARENA_R, aSt, aSt + 0.55);
        ctx.stroke();
      }
      // Floating dust motes (halved in low-power mode)
      var moteStep = isLowPowerMode ? 2 : 1;
      for (var mi = 0; mi < WC_LOBBY_MOTES.length; mi += moteStep) {
        var mt = WC_LOBBY_MOTES[mi];
        var mAng = mt.a + now * mt.sp;
        var mRad = WC_ARENA_R * mt.rf + Math.sin(now * 0.0012 + mt.ph) * 6.5;
        var mx = WC_CX + Math.cos(mAng) * mRad;
        var my = WC_CY + Math.sin(mAng) * mRad;
        var mAl = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(now * 0.002 + mt.ph));
        ctx.fillStyle = isLightTheme
          ? ('rgba(146,64,14,' + mAl.toFixed(3) + ')')
          : ('rgba(255,213,79,' + mAl.toFixed(3) + ')');
        ctx.beginPath();
        ctx.arc(mx, my, mt.sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var breathe = noAnim ? 1 : (0.72 + 0.28 * (0.5 + 0.5 * Math.sin(now * 0.0024)));
    ctx.fillStyle = isLightTheme
      ? ('rgba(44,33,23,' + (0.45 * breathe).toFixed(3) + ')')
      : ('rgba(241,245,249,' + (0.36 * breathe).toFixed(3) + ')');
    ctx.font = '900 13px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARENA SIAP', WC_CX, WC_CY - 8);
    ctx.fillStyle = isLightTheme ? 'rgba(66,52,40,0.46)' : 'rgba(203,213,225,0.32)';
    ctx.font = '700 10.5px Outfit, sans-serif';
    ctx.fillText('Ketik ' + wcFormatJoinKeywordsPlain() + ' di chat TikTok...', WC_CX, WC_CY + 10);
    // Subtle real-time live clock at lower inner ring
    var _dNow = new Date();
    var _hh = _dNow.getHours(); var _mm = _dNow.getMinutes(); var _ss = _dNow.getSeconds();
    var _clk = (_hh < 10 ? '0' : '') + _hh + ':' + (_mm < 10 ? '0' : '') + _mm + ':' + (_ss < 10 ? '0' : '') + _ss;
    ctx.fillStyle = isLightTheme ? 'rgba(146,64,14,0.58)' : 'rgba(245,158,11,0.52)';
    ctx.font = '800 9px Outfit, sans-serif';
    ctx.fillText('LIVE · ' + _clk, WC_CX, WC_CY + WC_ARENA_R * 0.78);
  }
  ctx.restore();

  // Shockwaves
  for (var si = wcShockwaves.length - 1; si >= 0; si--) {
    var sw = wcShockwaves[si];
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = sw.alpha;
    ctx.lineWidth = sw.thin ? 1.5 : 3;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    sw.r += 3.6;
    sw.alpha *= 0.88;
    if (sw.r >= sw.maxR || sw.alpha < 0.04) wcShockwaves.splice(si, 1);
  }

  // Draw Alive Players (unsafe rendered first, safe rendered on top so safe shields stand out cleanly)
  var isActiveRound = (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'clash');
  var isLowPower = document.body.classList.contains('low-power-mode');
  var isUrgentWindow = (wcPhase === 'lag_grace' || wcPhase === 'clash' || (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 5.0));
  var isPanicWindow = (!wcPaused && (wcPhase === 'lag_grace' || (wcPhase === 'playing' && wcTimerStarted && wcTimeLeft <= 3.0)));
  var pulseFast = 0.5 + 0.5 * Math.sin(now * 0.014);
  var pulseSlow = 0.5 + 0.5 * Math.sin(now * 0.005);

  var topWinId = wcGetTopWinsLeaderId();
  var activeStreakId = (wcWinStreak.id && wcWinStreak.count >= 2) ? String(wcWinStreak.id) : '';
  var activeStreakVal = activeStreakId ? wcWinStreak.count : 0;

  var renderList = alive.length > 1
    ? alive.slice().sort(function(a, b) {
        var sa = (a.safe ? 2 : 0) + (topWinId && String(a.id) === topWinId ? 1 : 0);
        var sb = (b.safe ? 2 : 0) + (topWinId && String(b.id) === topWinId ? 1 : 0);
        return sa - sb;
      })
    : alive;

  var useDuoClassicPodDraw = (typeof wcDuoUseClassicTwinPod === 'function') && wcDuoUseClassicTwinPod();
  if (useDuoClassicPodDraw && typeof wcDuoSyncClassicPodFollowers === 'function') {
    wcDuoSyncClassicPodFollowers();
  }

  for (var pi = 0; pi < renderList.length; pi++) {
    var pl = renderList[pi];
    var noAnimAv = document.body.classList.contains('no-animations');
    if (useDuoClassicPodDraw) {
      if (typeof wcDuoIsClassicPodFollower === 'function' && wcDuoIsClassicPodFollower(pl)) continue;
      if (typeof wcDuoDrawClassicTwinPod === 'function' && wcDuoDrawClassicTwinPod(ctx, pl, now, isActiveRound, isUrgentWindow, isPanicWindow, isLightTheme, isLowPower, noAnimAv, topWinId)) {
        continue;
      }
    }
    var rad = pl.r * pl.popScale;
    var plIdStr = String(pl.id || '');
    var isKingPlayer = !!(topWinId && plIdStr === topWinId);
    var plStreak = (activeStreakId && plIdStr === activeStreakId) ? activeStreakVal : 0;
    var isSafeState = isActiveRound && pl.safe;
    var isDangerState = isActiveRound && !pl.safe;
    var shakeOffX = pl.dupShakeTime > 0 ? Math.sin(pl.dupShakeTime * 58) * 5.5 : 0;
    var panicX = (isDangerState && isPanicWindow && !isLowPower) ? Math.sin(now * 0.048 + pi * 2.1) * 1.15 : 0;
    var panicY = (isDangerState && isPanicWindow && !isLowPower) ? Math.cos(now * 0.043 + pi * 1.7) * 0.95 : 0;
    var bobY = (!isLowPower && !noAnimAv && wcPhase !== 'clash') ? Math.sin(now * 0.0032 + (pl.bobPhase || 0)) * 1.35 : 0;
    var drawX = pl.x + shakeOffX + panicX;
    var drawY = pl.y + panicY + bobY;

    ctx.save();

    var clashBladeSpec = (wcPhase === 'clash' && isSafeState)
      ? wcGetClashBladeSpec(pl, isKingPlayer, plStreak, isLightTheme)
      : null;

    // 0. Clash Mode Hunter Color-Matched Motion Trail (behind shadow)
    if (clashBladeSpec && !isLowPower && !noAnimAv && Array.isArray(pl.clashTrail) && pl.clashTrail.length > 1) {
      var trLen = pl.clashTrail.length;
      for (var tiC = 0; tiC < trLen; tiC++) {
        var fracC = (tiC + 1) / trLen;
        var trPt = pl.clashTrail[tiC];
        ctx.beginPath();
        ctx.arc(trPt.x, trPt.y, rad * (0.42 + fracC * 0.46), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + clashBladeSpec.trailRgb + ', ' + (fracC * (isLightTheme ? 0.22 : 0.26)).toFixed(2) + ')';
        ctx.fill();
      }
    }

    // 1. Subtle natural contact drop shadow (no blurry neon aura)
    ctx.save();
    ctx.beginPath();
    ctx.arc(drawX, drawY + 2.2, rad + (isSafeState ? 1.5 : 0.5), 0, Math.PI * 2);
    ctx.fillStyle = isLightTheme ? 'rgba(28, 20, 13, 0.24)' : 'rgba(0, 0, 0, 0.42)';
    ctx.fill();
    ctx.restore();

    // 1b. Match Win-Streak Flame Halo (behind avatar portrait, zero shadowBlur!)
    if (plStreak >= 2) {
      wcDrawStreakFlameHalo(ctx, drawX, drawY, rad, plStreak, now, pi * 1.37 + 0.5, isLowPower, isLightTheme, false, isKingPlayer);
    }

    // 2. Outer Animated Status Polish Ring (behind/around avatar rim)
    if (clashBladeSpec) {
      wcDrawClashHunterBlades(ctx, drawX, drawY, rad, clashBladeSpec, now, pi, noAnimAv);
    } else if (wcPhase === 'clash' && isDangerState) {
      // Opsi 1 Clash Target: 4 crisp rotating crimson crosshair ticks
      ctx.save();
      var chPulse = 0.65 + 0.35 * Math.sin(now * 0.016);
      ctx.strokeStyle = isLightTheme
        ? ('rgba(190, 18, 60, ' + chPulse.toFixed(2) + ')')
        : ('rgba(254, 44, 85, ' + chPulse.toFixed(2) + ')');
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      var chIn = rad + 2.2;
      var chOut = rad + Math.max(6.5, rad * 0.38);
      for (var ck = 0; ck < 4; ck++) {
        var ca = ck * (Math.PI * 0.5) + (noAnimAv ? 0 : (now * 0.0022));
        ctx.beginPath();
        ctx.moveTo(drawX + Math.cos(ca) * chIn, drawY + Math.sin(ca) * chIn);
        ctx.lineTo(drawX + Math.cos(ca) * chOut, drawY + Math.sin(ca) * chOut);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (isSafeState) {
      // Crisp emerald outer shield ring + slow orbiting gold-white shield arcs
      ctx.save();
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad + 3.4, 0, Math.PI * 2);
      ctx.strokeStyle = clashBladeSpec ? ('rgba(' + clashBladeSpec.trailRgb + ', 0.52)') : 'rgba(34, 197, 94, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (!isLowPower) {
        var orbitAng = (now * 0.0022) + (pi * 0.9);
        ctx.strokeStyle = clashBladeSpec ? clashBladeSpec.edge : '#86efac';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(drawX, drawY, rad + 3.6, orbitAng, orbitAng + 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(drawX, drawY, rad + 3.6, orbitAng + Math.PI, orbitAng + Math.PI + 0.85);
        ctx.stroke();
      }
      ctx.restore();
    } else if (isDangerState) {
      // Unmistakable dashed target danger ring (contrasts clearly against solid green safe shield)
      ctx.save();
      var dashColor = (wcPhase === 'lag_grace') ? '#f97316' : '#fe2c55';
      var dashAlpha = isUrgentWindow ? (0.55 + 0.45 * pulseFast) : (0.45 + 0.3 * pulseSlow);
      ctx.strokeStyle = dashColor;
      ctx.globalAlpha = dashAlpha;
      ctx.lineWidth = isUrgentWindow ? 2.2 : 1.7;
      if (typeof ctx.setLineDash === 'function') {
        ctx.setLineDash([4.5, 4]);
        if (!isLowPower) ctx.lineDashOffset = -(now * 0.018);
      }
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad + 3.5, 0, Math.PI * 2);
      ctx.stroke();
      if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
      ctx.restore();
    }

    // 3. Clipped Avatar Portrait + Elastic Bump Squash-and-Stretch
    var hasSquash = !isLowPower && !noAnimAv && (pl.squash > 0.005);
    if (hasSquash) {
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(pl.squashAngle || 0);
      ctx.scale(1 - pl.squash, 1 + pl.squash * 0.85);
      ctx.rotate(-(pl.squashAngle || 0));
      ctx.translate(-drawX, -drawY);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
    ctx.clip();
    try {
      if (pl.av && pl.av.img && pl.av.img.complete && pl.av.img.naturalWidth > 0) {
        ctx.drawImage(pl.av.img, drawX - rad, drawY - rad, rad * 2, rad * 2);
      } else {
        ctx.fillStyle = pl.color;
        ctx.fill();
      }
    } catch (e) {
      ctx.fillStyle = pl.color;
      ctx.fill();
    }

    // Subtle dimming tint on UNSAFE avatars so SAFE avatars pop brighter immediately
    if (isDangerState) {
      ctx.fillStyle = isUrgentWindow ? 'rgba(42, 6, 16, 0.34)' : 'rgba(18, 6, 12, 0.22)';
      ctx.fillRect(drawX - rad, drawY - rad, rad * 2, rad * 2);
    }

    // Reason-specific rejection flash inside circle (Amber=DUPLIKAT, Red=INVALID/Kamus, Blue=SALAH RULE)
    var rejPal = pl.dupShakeTime > 0 ? wcGetRejectPalette(pl.lastRejectReason, isLightTheme) : null;
    if (rejPal) {
      ctx.fillStyle = 'rgba(' + rejPal.flashRgb + ', ' + Math.min(0.42, pl.dupShakeTime * 0.9).toFixed(2) + ')';
      ctx.fillRect(drawX - rad, drawY - rad, rad * 2, rad * 2);
    }

    // Fresh-answer diagonal sheen sweep when player just became SAFE
    if (pl.safeFlashTime > 0) {
      var tFlash = 1 - (pl.safeFlashTime / 0.65);
      var sweepX = drawX - rad * 1.8 + tFlash * (rad * 3.6);
      ctx.save();
      ctx.translate(sweepX, drawY);
      ctx.rotate(0.45);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.62 * (pl.safeFlashTime / 0.65)).toFixed(2) + ')';
      ctx.fillRect(-rad * 0.34, -rad * 1.5, rad * 0.68, rad * 3.0);
      ctx.restore();
    }
    ctx.restore();

    // 4. Crisp Main Status Outline (Double-trimmed for Safe, Solid High-Contrast for Danger/Neutral)
    if (rejPal) {
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = rejPal.ring;
      ctx.stroke();
    } else if (isSafeState) {
      // Crisp inner white rim + thick emerald/gold outer border
      ctx.beginPath();
      ctx.arc(drawX, drawY, Math.max(2, rad - 1.1), 0, Math.PI * 2);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(drawX, drawY, rad + 0.9, 0, Math.PI * 2);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = wcPhase === 'clash' ? '#f59e0b' : '#22c55e';
      ctx.stroke();
    } else if (isDangerState) {
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
      ctx.lineWidth = isUrgentWindow ? 3.0 : 2.5;
      ctx.strokeStyle = (wcPhase === 'lag_grace') ? '#f97316' : '#fe2c55';
      ctx.stroke();
    } else {
      // Neutral Lobby (sky blue) or Rolling (amber gold)
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad, 0, Math.PI * 2);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = (wcPhase === 'lobby') ? '#38bdf8' : '#f59e0b';
      ctx.stroke();
    }
    if (pl.bumpFlash > 0 && !rejPal) {
      ctx.beginPath();
      ctx.arc(drawX, drawY, rad + 1.2, 0, Math.PI * 2);
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + Math.min(0.85, pl.bumpFlash * 3.4).toFixed(2) + ')';
      ctx.stroke();
    }
    if (hasSquash) {
      ctx.restore();
    }

    // 4b. Match Win-Streak 3D Front Layer (Astronaut visor, Rocket porthole, UFO front rim, Saturn front ring)
    if (plStreak >= 2 && typeof wcDrawStreakFrontLayer === 'function') {
      wcDrawStreakFrontLayer(ctx, drawX, drawY, rad, plStreak, now, pi * 1.37 + 0.5, isLowPower, isLightTheme);
    }

    // 5. Corner Status Badge (Green Checkmark for SAFE | Urgent "!" for UNSAFE in final 5s/lag/clash)
    var bx = drawX + rad * 0.72;
    var by = drawY - rad * 0.72;
    if (isSafeState) {
      ctx.beginPath();
      ctx.arc(bx, by, 7.2, 0, Math.PI * 2);
      ctx.fillStyle = '#16a34a';
      ctx.fill();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 2.9, by + 0.2);
      ctx.lineTo(bx - 0.6, by + 2.5);
      ctx.lineTo(bx + 3.3, by - 2.3);
      ctx.stroke();
    } else if (isDangerState && isUrgentWindow) {
      var warnBadgeR = 6.2 + pulseFast * 0.8;
      ctx.beginPath();
      ctx.arc(bx, by, warnBadgeR, 0, Math.PI * 2);
      ctx.fillStyle = (wcPhase === 'lag_grace') ? '#ea580c' : '#e11d48';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 9px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', bx, by + 0.5);
    }

    // 5b. Top-Left Match Win-Streak Pill & Top-Wins Royal Crown Hat
    if (plStreak >= 2) {
      wcDrawStreakBadge(ctx, drawX, drawY, rad, plStreak);
    }
    if (isKingPlayer) {
      var crownCfg = wcGetCrownStackConfig(plStreak, rad);
      wcDrawCrownHat(ctx, drawX, drawY, rad, now, pi * 1.37 + 0.5, isLowPower, crownCfg.liftY, crownCfg.scaleMult);
    }

    // 6. Compact Rim-Mounted Nameplate Pill (sits snugly on avatar's lower edge so it never covers neighboring avatars)
    var maxChars = alive.length > 14 ? 8 : 10;
    var dispName = (typeof truncateGraphemes === 'function')
      ? truncateGraphemes(pl.name, maxChars, '…')
      : (pl.name.length > maxChars ? (pl.name.slice(0, maxChars - 1) + '…') : pl.name);
    ctx.font = '800 8.5px Outfit, "Twemoji Country Flags", sans-serif';
    var tw = ctx.measureText(dispName).width;
    var maxPillW = Math.max(36, rad * 2 + 12);
    var pw = Math.min(maxPillW, tw + 8);
    var ph = 11.5;
    var px = drawX - pw / 2;
    var py = drawY + rad - 5.5;

    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(px, py, pw, ph, 5);
    } else {
      ctx.rect(px, py, pw, ph);
    }
    if (rejPal) {
      ctx.fillStyle = rejPal.pillBg;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = rejPal.pillStroke;
      ctx.stroke();
    } else if (isSafeState) {
      ctx.fillStyle = isKingPlayer ? '#b45309' : '#15803d';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = isKingPlayer ? '#fde047' : '#86efac';
      ctx.stroke();
    } else if (isDangerState) {
      ctx.fillStyle = 'rgba(20, 14, 22, 0.92)';
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = isKingPlayer ? '#fde047' : ((wcPhase === 'lag_grace') ? '#f97316' : '#fe2c55');
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(15, 20, 30, 0.9)';
      ctx.fill();
      ctx.lineWidth = isKingPlayer ? 1.2 : 0.9;
      ctx.strokeStyle = isKingPlayer ? '#fde047' : 'rgba(255, 255, 255, 0.18)';
      ctx.stroke();
    }

    ctx.fillStyle = isDangerState ? '#ffe4e6' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dispName, drawX, py + ph * 0.52, pw - 5);
    ctx.restore();
  }

  // Particles
  for (var pti = wcParticles.length - 1; pti >= 0; pti--) {
    var pt = wcParticles[pti];
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
    ctx.restore();
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.rot += pt.vrot;
    pt.alpha *= 0.93;
    if (pt.alpha < 0.04) wcParticles.splice(pti, 1);
  }

  // Duo Mode Shield Shatter Shards & Crisp Floating Banners (Space Orbit / Classic Arena)
  if (typeof wcDuoDrawShieldFx === 'function') {
    wcDuoDrawShieldFx(ctx, now, isLightTheme, dt);
  }

  // Topmost Layer: Avatar-attached speech bubbles (follows moving avatar cleanly, sorted oldest -> newest)
  var bubbleItems = [];
  for (var bIdx = 0; bIdx < renderList.length; bIdx++) {
    var bPl = renderList[bIdx];
    if (!bPl || !bPl.alive || !bPl.chatBubble) continue;
    var bShakeX = bPl.dupShakeTime > 0 ? Math.sin(bPl.dupShakeTime * 58) * 5.5 : 0;
    var bRad = bPl.r * bPl.popScale;
    var bIsKing = !!(topWinId && String(bPl.id || '') === topWinId);
    bubbleItems.push({
      pl: bPl,
      x: bPl.x + bShakeX,
      y: bPl.y,
      rad: bRad,
      isKing: bIsKing,
      createdAt: bPl.chatBubble.createdAt || 0
    });
  }
  if (bubbleItems.length > 1) {
    bubbleItems.sort(function(a, b) { return a.createdAt - b.createdAt; });
  }
  for (var drawBi = 0; drawBi < bubbleItems.length; drawBi++) {
    var biObj = bubbleItems[drawBi];
    wcDrawPlayerSpeechBubble(ctx, biObj.pl, biObj.x, biObj.y, biObj.rad, biObj.isKing, isLightTheme);
  }
}

function wcDrawPlayerSpeechBubble(ctx, pl, drawX, drawY, rad, isKingPlayer, isLightTheme) {
  var b = pl.chatBubble;
  if (!b) return;
  var age = b.age || 0;
  var ttl = b.ttl || 2.0;
  if (age >= ttl) return;

  // Pop-in spring (0..0.16s), steady hold, smooth fade-out (last 0.34s)
  var alpha = 1;
  var scale = 1;
  var floatOffY = 0;
  var popDur = 0.16;
  var fadeDur = 0.34;
  if (age < popDur) {
    var u = age / popDur;
    var c1 = 1.70158;
    var c3 = c1 + 1;
    var easeOutBack = 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
    scale = 0.55 + 0.45 * easeOutBack;
    alpha = Math.min(1, u * 1.8);
    floatOffY = (1 - u) * 5;
  } else if (age > ttl - fadeDur) {
    var f = (age - (ttl - fadeDur)) / fadeDur;
    alpha = Math.max(0, 1 - f * f);
    scale = 1 - f * 0.08;
    floatOffY = -f * 7;
  }
  if (alpha <= 0.02) return;

  var isReject = !!b.isReject;
  var tailH = 5.5;
  var tailHalfW = 4.8;
  var rCorner = 9;
  var bw, bh, textW, subW;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (isReject) {
    ctx.font = '900 8px Outfit, sans-serif';
    subW = ctx.measureText(b.subTag || 'INVALID!').width;
    ctx.font = '900 10.5px Outfit, sans-serif';
    var rejWord = b.text ? ('"' + b.text + '"') : '';
    textW = rejWord ? ctx.measureText(rejWord).width : 0;
    bw = Math.min(148, Math.max(60, Math.max(subW, textW) + 18));
    bh = rejWord ? 29 : 19;
  } else {
    ctx.font = '900 11.5px Outfit, sans-serif';
    textW = ctx.measureText(b.text || '').width;
    bw = Math.min(152, Math.max(52, textW + 28));
    bh = 22;
  }

  // Placement: above avatar (respecting crown hat height), auto-flip below if near top canvas edge
  var crownExtra = isKingPlayer ? Math.round(rad * 0.62 + 6) : 0;
  var anchorTopY = drawY - rad - 5 - crownExtra;
  var placeBelow = (anchorTopY - tailH - bh < 8);
  var by = placeBelow
    ? (drawY + rad + 12 + tailH - floatOffY)
    : (anchorTopY - tailH - bh + floatOffY);
  var maxCanvasW = (typeof wcIsAquariumTheme === 'function' && wcIsAquariumTheme()) ? (WC_AQ_TANK.x + WC_AQ_TANK.w) : WC_CANVAS_W;
  var bx = Math.max(8, Math.min(maxCanvasW - bw - 8, drawX - bw * 0.5));
  var tailTipX = Math.max(bx + rCorner + tailHalfW + 1, Math.min(bx + bw - rCorner - tailHalfW - 1, drawX));
  var pivotX = tailTipX;
  var pivotY = placeBelow ? (by - tailH) : (by + bh + tailH);

  ctx.translate(pivotX, pivotY);
  ctx.scale(scale, scale);
  ctx.translate(-pivotX, -pivotY);

  // Palette: high-contrast sharp borders, zero blurry neon shadowBlur
  var fillCol, strokeCol, mainTextCol, subTextCol, iconCol;
  if (isReject) {
    var bRejPal = wcGetRejectPalette(b.reason, isLightTheme);
    fillCol = bRejPal.bubbleFill;
    strokeCol = bRejPal.bubbleStroke;
    subTextCol = bRejPal.subText;
    mainTextCol = bRejPal.mainText;
  } else {
    if (isLightTheme) {
      fillCol = '#fffdf8';
      strokeCol = '#15803d';
      mainTextCol = '#14532d';
      iconCol = '#16a34a';
    } else {
      fillCol = 'rgba(6, 78, 59, 0.96)';
      strokeCol = '#4ade80';
      mainTextCol = '#ffffff';
      iconCol = '#4ade80';
    }
  }

  function traceBubblePath(ox, oy) {
    var x0 = bx + ox;
    var y0 = by + oy;
    var x1 = x0 + bw;
    var y1 = y0 + bh;
    var tx = tailTipX + ox;
    ctx.beginPath();
    ctx.moveTo(x0 + rCorner, y0);
    if (placeBelow) {
      ctx.lineTo(tx - tailHalfW, y0);
      ctx.lineTo(tx, y0 - tailH);
      ctx.lineTo(tx + tailHalfW, y0);
    }
    ctx.lineTo(x1 - rCorner, y0);
    ctx.quadraticCurveTo(x1, y0, x1, y0 + rCorner);
    ctx.lineTo(x1, y1 - rCorner);
    ctx.quadraticCurveTo(x1, y1, x1 - rCorner, y1);
    if (!placeBelow) {
      ctx.lineTo(tx + tailHalfW, y1);
      ctx.lineTo(tx, y1 + tailH);
      ctx.lineTo(tx - tailHalfW, y1);
    }
    ctx.lineTo(x0 + rCorner, y1);
    ctx.quadraticCurveTo(x0, y1, x0, y1 - rCorner);
    ctx.lineTo(x0, y0 + rCorner);
    ctx.quadraticCurveTo(x0, y0, x0 + rCorner, y0);
    ctx.closePath();
  }

  // Subtle natural offset drop shadow (no shadowBlur!)
  traceBubblePath(0, 2.2);
  ctx.fillStyle = isLightTheme ? 'rgba(44, 33, 23, 0.22)' : 'rgba(0, 0, 0, 0.42)';
  ctx.fill();

  // Main bubble body + crisp border
  traceBubblePath(0, 0);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = strokeCol;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Bubble text content
  ctx.textBaseline = 'middle';
  if (isReject) {
    ctx.textAlign = 'center';
    var rejWordTxt = b.text ? ('"' + b.text + '"') : '';
    if (rejWordTxt) {
      ctx.font = '900 7.8px Outfit, sans-serif';
      ctx.fillStyle = subTextCol;
      ctx.fillText(b.subTag || 'INVALID!', bx + bw * 0.5, by + 8.5, bw - 12);
      ctx.font = '900 10.2px Outfit, sans-serif';
      ctx.fillStyle = mainTextCol;
      ctx.fillText(rejWordTxt, bx + bw * 0.5, by + 20, bw - 12);
    } else {
      ctx.font = '900 9.5px Outfit, sans-serif';
      ctx.fillStyle = mainTextCol;
      ctx.fillText(b.subTag || 'INVALID!', bx + bw * 0.5, by + bh * 0.52, bw - 12);
    }
  } else {
    // Crisp vector green checkmark on left + ultra-bold answer word
    var chkCx = bx + 11.5;
    var chkCy = by + bh * 0.5;
    ctx.beginPath();
    ctx.moveTo(chkCx - 3.6, chkCy + 0.2);
    ctx.lineTo(chkCx - 1.0, chkCy + 2.8);
    ctx.lineTo(chkCx + 3.8, chkCy - 2.6);
    ctx.strokeStyle = iconCol;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.font = '900 11.5px Outfit, sans-serif';
    ctx.fillStyle = mainTextCol;
    ctx.textAlign = 'left';
    ctx.fillText(b.text || '', bx + 19.5, by + bh * 0.53, bw - 26);
  }

  ctx.restore();
}

// Bot Demo Simulation (lets Host test/demo Word Clash live or offline anytime)
function wcScheduleBotRoundActions() {
  wcClearBotTimers();
  if (!wcBotDemoActive || wcPhase !== 'playing' || !wcCurrentRule) return;

  // Duo Bot Demo: pick ~60% of alive Duos to survive (with ~45% scoring 2/2 KOMPAK +Perisai!) so battles & shield saves shine!
  if (typeof wcIsDuoActive === 'function' && wcIsDuoActive() && typeof wcDuoGetAlivePairs === 'function') {
    var alivePairsB = wcDuoGetAlivePairs();
    if (alivePairsB.length === 0) return;
    var pairTarget = alivePairsB.length <= 2 ? 1 : Math.max(1, Math.floor(alivePairsB.length * 0.62));
    var shufPairs = alivePairsB.slice().sort(function() { return Math.random() - 0.5; });
    var winPairs = shufPairs.slice(0, pairTarget);
    var botPickList = [];
    for (var wp = 0; wp < winPairs.length; wp++) {
      var memsB = wcDuoGetPairMembers(winPairs[wp]).filter(function(m) { return m && m.alive && m.isBot && !m.duoAnsweredSelf; });
      if (memsB.length > 0) botPickList.push(memsB[0]);
      if (memsB.length > 1 && Math.random() < 0.48) botPickList.push(memsB[1]);
    }
    var duoWords = wcFindSampleWordsForRule(wcCurrentRule.check, botPickList.length + 5);
    botPickList.forEach(function(botD, idxD) {
      var delayD = 1100 + idxD * 740 + Math.floor(Math.random() * 550);
      var tidD = setTimeout(function() {
        if (!wcBotDemoActive || wcPaused || wcPhase !== 'playing' || !botD.alive || botD.duoAnsweredSelf) return;
        var wD = duoWords[idxD] || ('DUO' + (idxD + 1));
        if (!wcUsedWords.has(wD)) wcMarkPlayerSafe(botD, wD);
      }, delayD);
      wcBotTimers.push(tidD);
    });
    return;
  }

  var unsafeBots = wcPlayers.filter(function(p) { return p.alive && !p.safe && p.isBot; });
  if (unsafeBots.length === 0) return;

  // Leave ~35-45% unsafe so battles are exciting & reach a LAST SURVIVOR
  var safeTarget = unsafeBots.length <= 2
    ? 1
    : Math.max(1, Math.floor(unsafeBots.length * (0.55 + Math.random() * 0.12)));

  var shuffled = unsafeBots.slice().sort(function() { return Math.random() - 0.5; });
  var winners = shuffled.slice(0, safeTarget);
  var losers = shuffled.slice(safeTarget);
  var sampleWords = wcFindSampleWordsForRule(wcCurrentRule.check, winners.length + 5);

  winners.forEach(function(bot, idx) {
    var delay = 1100 + idx * 780 + Math.floor(Math.random() * 600);
    var tId = setTimeout(function() {
      if (!wcBotDemoActive || wcPaused || wcPhase !== 'playing' || !bot.alive || bot.safe) return;
      var w = sampleWords[idx] || ('SURVIVE' + (idx + 1));
      if (!wcUsedWords.has(w)) {
        wcMarkPlayerSafe(bot, w);
      }
    }, delay);
    wcBotTimers.push(tId);
  });

  // Schedule 1 realistic duplicate-word rejection demo from an unsafe bot
  if (losers.length > 0 && winners.length > 0) {
    var dupBot = losers[0];
    var dupTimer = setTimeout(function() {
      if (!wcBotDemoActive || wcPhase !== 'playing' || !dupBot.alive || dupBot.safe) return;
      var claimed = Array.from(wcUsedWords)[0];
      if (claimed) wcTriggerDuplicateReject(dupBot, claimed);
    }, 3400);
    wcBotTimers.push(dupTimer);
  }
}

function wcUpdateBotButtonsUI() {
  var qBtn = document.getElementById('wcQuickBotBtn');
  var qLbl = document.getElementById('wcQuickBotLabel');
  var sBtn = document.getElementById('wcBotDemoSettingBtn');
  if (qBtn) qBtn.classList.toggle('is-active', wcBotDemoActive);
  if (qLbl) qLbl.textContent = wcBotDemoActive ? 'Bot: ON' : 'Bot Demo';
  if (sBtn) {
    sBtn.classList.toggle('is-active', wcBotDemoActive);
    sBtn.innerHTML = wcBotDemoActive
      ? '<i class="fa-solid fa-robot"></i> Stop Bot Demo'
      : '<i class="fa-solid fa-robot"></i> Simulasi Bot';
  }
}

function toggleWordClashBotDemo(e) {
  if (e) e.stopPropagation();
  wcBotDemoActive = !wcBotDemoActive;
  wcUpdateBotButtonsUI();

  if (wcIsTeamWarActive()) {
    if (wcBotDemoActive) {
      wcTwSeedDemoBots();
      if (wcTw.phase === 'playing') {
        wcTw.timerStarted = true;
        wcTwUpdateHud();
        wcTwScheduleBots();
      }
      if (typeof showToast === 'function') showToast('Simulasi Bot Team War aktif!', 1800);
    } else {
      wcTwClearBotTimer();
      if (typeof showToast === 'function') showToast('Simulasi Bot dimatikan', 1500);
    }
    return;
  }

  if (wcBotDemoActive) {
    // Spawn bots if fewer than 6 players are currently in the arena
    var needed = Math.min(wcSettings.maxPlayers, 12);
    for (var i = 0; i < WC_BOT_ROSTER.length && wcPlayers.length < needed; i++) {
      var botId = 'bot_' + WC_BOT_ROSTER[i].toLowerCase();
      if (!wcPlayers.some(function(p) { return p.id === botId; })) {
        wcPlayers.push(wcSpawnPlayerObj(botId, WC_BOT_ROSTER[i], '', true));
      }
    }
    wcRescaleAliveRadii();
    if (wcPhase === 'lobby' || wcPhase === 'idle') {
      wcSetupRound(1);
    } else if (wcPhase === 'playing') {
      wcTimerStarted = true;
      wcUpdateHud();
      wcScheduleBotRoundActions();
    }
    if (typeof showToast === 'function') showToast('Simulasi Bot Word Clash aktif!', 1800);
  } else {
    wcClearBotTimers();
    if (typeof showToast === 'function') showToast('Simulasi Bot dimatikan', 1500);
  }
}

function syncWordClashHostDockUI() {
  var dock = document.getElementById('wcHostDock');
  var toggleBtn = document.getElementById('wcHostDockToggle');
  var statusPill = document.getElementById('wcHostDockStatus');
  var pauseBtn = document.getElementById('wcQuickPauseBtn');
  var pauseIcon = document.getElementById('wcQuickPauseIcon');
  var pauseLbl = document.getElementById('wcQuickPauseLabel');

  if (dock) dock.classList.toggle('is-collapsed', !!wcHostDockCollapsed);
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', wcHostDockCollapsed ? 'false' : 'true');
  if (statusPill) statusPill.style.display = wcPaused ? 'inline-flex' : 'none';
  if (pauseBtn) pauseBtn.classList.toggle('is-paused', !!wcPaused);
  if (pauseIcon) pauseIcon.className = wcPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
  if (pauseLbl) pauseLbl.textContent = wcPaused ? 'Lanjut' : 'Jeda';
}

function setWordClashHostDockCollapsed(collapsed) {
  wcHostDockCollapsed = !!collapsed;
  try { localStorage.setItem('wordclash_host_dock_collapsed', wcHostDockCollapsed ? 'true' : 'false'); } catch (e) {}
  syncWordClashHostDockUI();
}

function toggleWordClashHostDock(e) {
  if (e) e.stopPropagation();
  setWordClashHostDockCollapsed(!wcHostDockCollapsed);
}

function toggleWordClashPause(e) {
  if (e) e.stopPropagation();
  if (wcIsTeamWarActive()) {
    wcPaused = !wcPaused;
    wcPausedAtTs = wcPaused ? performance.now() : 0;
    wcTwUpdateHud();
    syncWordClashHostDockUI();
    if (!wcPaused && wcBotDemoActive && wcTw.phase === 'playing') wcTwScheduleBots();
    if (typeof showToast === 'function') showToast(wcPaused ? 'Team War dijeda' : 'Team War dilanjutkan!', 1400);
    return;
  }
  var now = performance.now();
  if (!wcPaused) {
    wcPaused = true;
    wcPausedAtTs = now;
    if (wcPhase === 'rolling' && wcRouletteStepTimer) {
      clearTimeout(wcRouletteStepTimer);
      wcRouletteStepTimer = null;
    } else if (wcPhase === 'ko_overlay') {
      wcClearTimers();
    }
    var scopeP = document.getElementById('wcRuleScopeTag');
    if (scopeP) scopeP.textContent = 'DIJEDA · PAUSED';
    wcUpdateHud();
    if (typeof showToast === 'function') showToast('Word Clash dijeda', 1400);
  } else {
    var pauseDur = wcPausedAtTs > 0 ? Math.max(0, now - wcPausedAtTs) : 0;
    wcPaused = false;
    wcPausedAtTs = 0;
    if (wcPhase === 'lobby' && wcLobbyStartTs > 0) {
      wcLobbyStartTs += pauseDur;
    } else if (wcPhase === 'rolling') {
      wcRouletteStartTs += pauseDur;
      var remRoll = Math.max(80, wcRouletteDurationMs - (now - wcRouletteStartTs));
      if (wcRouletteLockedBeat) {
        wcRouletteStepTimer = setTimeout(function() {
          if (wcPhase === 'rolling' && currentGameMode === 'wordclash' && !wcPaused) {
            wcLockAndStartRound(wcRouletteRoundNum, wcRoulettePendingRule);
          }
        }, remRoll);
      } else if (typeof wcRouletteResumeFn === 'function') {
        wcRouletteResumeFn();
      }
    } else if (wcPhase === 'playing') {
      var scopeR = document.getElementById('wcRuleScopeTag');
      if (scopeR) scopeR.textContent = wcSettings.uniqueScope === 'match' ? '1× PER MATCH' : 'TANPA DOBEL';
      if (wcBotDemoActive) wcScheduleBotRoundActions();
    } else if (wcPhase === 'lag_grace') {
      wcLagStartTs += pauseDur;
    } else if (wcPhase === 'clash') {
      wcClashStartTs += pauseDur;
    } else if (wcPhase === 'ko_overlay') {
      wcMemorialStartTs += pauseDur;
      var remMem = Math.max(80, wcMemorialDurationMs - (now - wcMemorialStartTs));
      wcScheduleTimeout(function() {
        wcAdvanceFromMemorial();
      }, remMem);
    }
    wcUpdateHud();
    if (typeof showToast === 'function') showToast('Word Clash dilanjutkan!', 1400);
  }
}

function rerollWordClashRule(e) {
  if (e) e.stopPropagation();
  wcPaused = false;
  wcPausedAtTs = 0;
  if (wcIsTeamWarActive()) {
    if ((wcTw.phase === 'playing' || wcTw.phase === 'rolling' || wcTw.phase === 'lag_grace') && !wcTw.roundTransitionLock) {
      wcTwSetupRound(wcTw.round, true);
      if (typeof showToast === 'function') showToast('Mengacak ulang aturan Team War Ronde ' + wcTw.round + '!', 1500);
    } else {
      if (typeof showToast === 'function') showToast('Acak ulang tersedia saat Ronde Aktif', 1400);
    }
    return;
  }
  if (wcPhase === 'playing' || wcPhase === 'lag_grace' || wcPhase === 'rolling') {
    wcSetupRound(wcRoundNumber);
    if (typeof showToast === 'function') showToast('Mengacak ulang aturan Ronde ' + wcRoundNumber + '!', 1500);
  } else if (wcPhase === 'lobby') {
    wcSetupRound(1);
  } else {
    if (typeof showToast === 'function') showToast('Acak ulang tersedia saat Ronde Aktif', 1400);
  }
}

function extendWordClashTime(sec, e) {
  if (e) e.stopPropagation();
  var addSec = Math.max(1, parseInt(sec, 10) || 10);
  if (wcIsTeamWarActive()) {
    if (wcTw.phase === 'playing' && !wcTw.roundTransitionLock) {
      wcTw.timeLeft += addSec;
      wcTw.maxTime = Math.max(wcTw.maxTime, wcTw.timeLeft);
      wcTwUpdateHud();
      if (window.sounds && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
      if (typeof showToast === 'function') showToast('+' + addSec + ' detik ditambahkan!', 1400);
    } else if (wcTw.phase === 'lag_grace' && !wcTw.roundTransitionLock) {
      wcTw.lagRemain += addSec;
      wcTw.lagMax = Math.max(wcTw.lagMax, wcTw.lagRemain);
      wcTwUpdateHud();
      if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
      if (typeof showToast === 'function') showToast('+' + addSec + ' detik jeda lag!', 1400);
    } else {
      if (typeof showToast === 'function') showToast('Tambah waktu tersedia saat Ronde Aktif', 1400);
    }
    return;
  }
  if (wcPhase === 'playing') {
    wcTimeLeft += addSec;
    wcMaxTime = Math.max(wcMaxTime, wcTimeLeft);
    var tEl = document.getElementById('wcTimerNum');
    if (tEl) {
      tEl.classList.toggle('danger', wcTimeLeft <= 5.0);
      tEl.innerHTML = '<i class="fa-solid fa-stopwatch"></i> ' + wcTimeLeft.toFixed(1) + 's';
    }
    if (window.sounds && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
    if (typeof showToast === 'function') showToast('+' + addSec + ' detik ditambahkan!', 1400);
  } else if (wcPhase === 'lobby' && wcSettings.joinMode === 'auto' && wcLobbyStartTs > 0) {
    wcLobbyDurationMs += addSec * 1000;
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
    if (typeof showToast === 'function') showToast('+' + addSec + ' detik waktu Lobby!', 1400);
  } else if (wcPhase === 'lag_grace') {
    wcLagDurationMs += addSec * 1000;
    if (window.sounds && typeof window.sounds.playKey === 'function') window.sounds.playKey();
    if (typeof showToast === 'function') showToast('+' + addSec + ' detik jeda lag!', 1400);
  } else {
    if (typeof showToast === 'function') showToast('Tambah waktu tersedia saat Lobby atau Ronde Aktif', 1400);
  }
}

function triggerWordClashPrimaryAction(e) {
  if (e) e.stopPropagation();
  wcPaused = false;
  wcPausedAtTs = 0;
  if (wcIsTeamWarActive()) {
    if (wcTw.phase === 'victory') {
      wcTwStartNewMatch();
    } else if (wcTw.phase === 'rolling') {
      wcTwLockAndStartRound();
    } else if (wcTw.phase === 'playing' && !wcTw.roundTransitionLock) {
      if (!wcTw.timerStarted) {
        wcTw.timerStarted = true;
        wcTwUpdateHud();
        if (window.sounds && typeof window.sounds.playGreenChime === 'function') window.sounds.playGreenChime();
      } else {
        wcTw.timeLeft = 0;
        wcTwStartLagGracePhase();
      }
    } else if (wcTw.phase === 'lag_grace' && !wcTw.roundTransitionLock) {
      wcTwResolveRound();
    }
    return;
  }
  if (wcPhase === 'lobby') {
    var readyCnt = wcPlayers.filter(function(p) { return p.alive; }).length;
    if (!wcBotDemoActive && readyCnt < WC_MIN_PLAYERS_TO_START) {
      wcRefreshLobbySubText();
      if (typeof showToast === 'function') {
        showToast('Minimal ' + WC_MIN_PLAYERS_TO_START + ' pemain untuk mulai! (' + readyCnt + '/' + WC_MIN_PLAYERS_TO_START + ')', 2000);
      }
      return;
    }
    wcSetupRound(1);
  } else if (wcPhase === 'rolling') {
    wcLockAndStartRound(wcRouletteRoundNum, wcRoulettePendingRule);
  } else if (wcPhase === 'playing') {
    wcTimerStarted = true;
    wcTimeLeft = 0;
    wcStartLagGracePhase();
  } else if (wcPhase === 'lag_grace') {
    wcStartBattlePhase();
  } else if (wcPhase === 'clash') {
    wcFinishBattlePhase();
  } else if (wcPhase === 'ko_overlay') {
    wcAdvanceFromMemorial();
  } else if (wcPhase === 'champion') {
    resetWordClashArena();
  }
}

function resetWordClashArena(e) {
  if (e) e.stopPropagation();
  wcClearTimers();
  wcClearBotTimers();
  if (wcIsTeamWarActive()) {
    wcTwStartNewMatch();
    return;
  }
  if (wcConfettiRafId) {
    cancelAnimationFrame(wcConfettiRafId);
    wcConfettiRafId = null;
  }
  var champOv = document.getElementById('wcChampOverlay');
  if (champOv) champOv.classList.remove('show');
  var koOv = document.getElementById('wcKoOverlay');
  if (koOv) koOv.classList.remove('show');
  var arenaBoxR = document.getElementById('wcArenaBox');
  if (arenaBoxR) arenaBoxR.classList.remove('is-warning', 'is-lag', 'is-battle');

  wcPlayers = [];
  wcKnockedOut = [];
  wcParticles = [];
  wcShockwaves = [];
  if (typeof wcDuoResetState === 'function') wcDuoResetState();
  wcAqResetTransientFx(true);
  wcUsedWords.clear();
  // Keep wcUsedRuleIds, wcLastRuleGroup & wcLastRuleType across matches so rules never repeat during a live session
  wcPaused = false;
  wcPausedAtTs = 0;
  wcRouletteResumeFn = null;
  wcMemorialPendingChamp = null;
  wcMemorialNextAction = 'next_round';

  if (wcBotDemoActive) {
    var count = Math.min(wcSettings.maxPlayers, 12);
    if (typeof wcIsDuoActive === 'function' && wcIsDuoActive() && count % 2 === 1) count = Math.max(4, count - 1);
    for (var i = 0; i < count && i < WC_BOT_ROSTER.length; i++) {
      wcPlayers.push(wcSpawnPlayerObj('bot_' + WC_BOT_ROSTER[i].toLowerCase(), WC_BOT_ROSTER[i], '', true));
    }
    if (typeof wcDuoFinalizePairsForMatch === 'function') wcDuoFinalizePairsForMatch();
  }

  renderWordClashHof();
  renderWordClashKoMarquee();

  if (!wcBotDemoActive) {
    wcStartLobbyPhase();
  } else {
    wcSetupRound(1);
  }
}

function resetWordClashMiniW500Hof(e) {
  if (e) e.stopPropagation();
  wcMiniW500Hof = [];
  wcMiniW500.topPopTs = 0;
  wcSaveMiniW500Hof();
  wcRenderMiniW500Card();
}

function resetWordClashHof(e, fromRemote) {
  if (e) e.stopPropagation();
  wcHofWins = [];
  wcWinStreak = { id: '', name: '', count: 0, updatedAt: Date.now() };
  wcMiniW500Hof = [];
  wcMiniW500.topPopTs = 0;
  wcSaveHof();
  wcSaveWinStreak();
  wcSaveMiniW500Hof();
  if (!fromRemote && typeof window.notifyServerLeaderboardReset === 'function') {
    window.notifyServerLeaderboardReset('wcHof');
  }
  renderWordClashHof();
  wcRenderMiniW500Card();
  if (typeof showToast === 'function') showToast('Hall of Fame Word Clash & Top Player W500 direset!', 1800);
}

// Settings Setters & UI Sync
function wcSyncSelectValue(id, val, suffix) {
  var sel = document.getElementById(id);
  if (!sel) return;
  var strVal = String(val);
  var found = false;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === strVal) {
      found = true;
      break;
    }
  }
  if (!found && typeof document.createElement === 'function') {
    var opt = document.createElement('option');
    opt.value = strVal;
    opt.textContent = strVal + (suffix || '');
    sel.appendChild(opt);
  }
  sel.value = strVal;
}

function syncWordClashSettingsUI() {
  var isTw = wcIsTeamWarActive();
  var isDuo = (typeof wcIsDuoActive === 'function') && wcIsDuoActive();
  var curFmt = isTw ? 'teamwar' : (isDuo ? 'duo' : 'survival');
  var twShieldsMax = wcGetTeamWarMaxShields();
  var fmtLbl = document.getElementById('wcBattleFormatLabel');
  if (fmtLbl) fmtLbl.textContent = isTw ? ('Team War · ' + twShieldsMax + ' HP') : (isDuo ? 'Duo Berpasangan' : 'Survival');
  document.querySelectorAll('[data-wc-format]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-format') === curFmt);
  });
  var twShLbl = document.getElementById('wcTwShieldsLabel');
  if (twShLbl) twShLbl.textContent = twShieldsMax + ' Perisai';
  document.querySelectorAll('[data-wc-twshields]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-twshields'), 10) === twShieldsMax);
  });
  var twBlock = document.getElementById('wcTeamWarSettingsBlock');
  if (twBlock) twBlock.style.display = isTw ? 'block' : 'none';
  document.querySelectorAll('.wc-survival-only-set').forEach(function(el) {
    el.style.display = isTw ? 'none' : '';
  });

  var twContrib = wcGetTeamWarContribMode();
  var twContribNames = { free: 'Bebas (2.5d)', max3: 'Maks. 3 Kata', one: '1 Kata/Ronde' };
  var twContribLbl = document.getElementById('wcTwContribLabel');
  if (twContribLbl) twContribLbl.textContent = twContribNames[twContrib] || 'Bebas (2.5d)';
  document.querySelectorAll('[data-wc-twcontrib]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-twcontrib') === twContrib);
  });

  var twDur = wcGetTeamWarDurationSec();
  var twDurLbl = document.getElementById('wcTwDurationLabel');
  if (twDurLbl) twDurLbl.textContent = twDur + ' Detik';
  wcSyncSelectValue('wcTwDurationSelect', twDur, ' Detik');
  document.querySelectorAll('[data-wc-twdur]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-twdur'), 10) === twDur);
  });

  var wcCont = document.getElementById('wordclashContainer');
  if (wcCont) {
    wcCont.classList.toggle('wc-is-teamwar', isTw);
    wcCont.classList.toggle('wc-is-duo', isDuo);
  }
  var qFmtBtn = document.getElementById('wcQuickFormatBtn');
  var qFmtIcon = document.getElementById('wcQuickFormatIcon');
  var qFmtLbl = document.getElementById('wcQuickFormatLabel');
  if (qFmtBtn) {
    qFmtBtn.classList.toggle('is-teamwar', isTw);
    qFmtBtn.classList.toggle('is-duo', isDuo);
  }
  if (qFmtIcon) qFmtIcon.className = isTw ? 'fa-solid fa-skull' : (isDuo ? 'fa-solid fa-shield-halved' : 'fa-solid fa-user-group');
  if (qFmtLbl) qFmtLbl.textContent = isTw ? 'Ke Survival' : (isDuo ? 'Ke Team War' : 'Mode Duo');

  var joinLbl = document.getElementById('wcJoinModeLabel');
  if (joinLbl) joinLbl.textContent = wcSettings.joinMode === 'lobby' ? 'Lobby JOIN' : 'Auto-Join R1';
  document.querySelectorAll('[data-wc-join]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-join') === wcSettings.joinMode);
  });

  var kws = wcGetJoinKeywords();
  var kwCanon = kws.join(', ');
  wcSettings.joinKeyword = kwCanon;
  var isFreeKw = kws[0] === '*';
  var kwLbl = document.getElementById('wcJoinKeywordLabel');
  if (kwLbl) kwLbl.textContent = isFreeKw ? 'Bebas (2 Kata)' : kws.join(' / ');
  var kwInp = document.getElementById('wcJoinKeywordInput');
  if (kwInp && document.activeElement !== kwInp) kwInp.value = isFreeKw ? 'BEBAS' : kwCanon;
  document.querySelectorAll('[data-wc-joinkw]').forEach(function(btn) {
    btn.classList.toggle('active', kws.length === 1 && btn.getAttribute('data-wc-joinkw') === kws[0]);
  });

  var lobSec = Math.max(5, parseInt(wcSettings.lobbyDuration, 10) || 15);
  wcSettings.lobbyDuration = lobSec;
  var lobLbl = document.getElementById('wcLobbyTimeLabel');
  if (lobLbl) lobLbl.textContent = lobSec + ' Detik';
  wcSyncSelectValue('wcLobbyTimeSelect', lobSec, ' Detik');
  document.querySelectorAll('[data-wc-lobby]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-lobby'), 10) === lobSec);
  });

  var timeLbl = document.getElementById('wcBaseTimeLabel');
  if (timeLbl) timeLbl.textContent = wcSettings.baseDuration + ' Detik';
  wcSyncSelectValue('wcBaseTimeSelect', wcSettings.baseDuration, 's');
  document.querySelectorAll('[data-wc-time]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-time'), 10) === wcSettings.baseDuration);
  });

  var stepLbl = document.getElementById('wcTimeStepLabel');
  if (stepLbl) stepLbl.textContent = wcSettings.timeStep === 0 ? 'Tetap (0s)' : ('-' + wcSettings.timeStep + ' Detik');
  wcSyncSelectValue('wcTimeStepSelect', wcSettings.timeStep, 's');
  document.querySelectorAll('[data-wc-step]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-step'), 10) === wcSettings.timeStep);
  });

  var curMinTime = Math.max(5, Math.min(30, parseInt(wcSettings.minDuration, 10) || 10));
  var minLbl = document.getElementById('wcMinTimeLabel');
  if (minLbl) minLbl.textContent = curMinTime + ' Detik';
  wcSyncSelectValue('wcMinTimeSelect', curMinTime, 's');
  document.querySelectorAll('[data-wc-mintime]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-mintime'), 10) === curMinTime);
  });

  var timerSumLbl = document.getElementById('wcTimerSummaryVal');
  if (timerSumLbl) {
    var stepTxt = wcSettings.timeStep === 0 ? 'tetap' : ('-' + wcSettings.timeStep + 's');
    timerSumLbl.textContent = wcSettings.baseDuration + 's · ' + stepTxt + ' · min ' + curMinTime + 's';
  }

  var maxLbl = document.getElementById('wcMaxPlayersLabel');
  if (maxLbl) maxLbl.textContent = wcSettings.maxPlayers + ' Pemain';
  wcSyncSelectValue('wcMaxPlayersSelect', wcSettings.maxPlayers, ' Pemain');
  document.querySelectorAll('[data-wc-max]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-max'), 10) === wcSettings.maxPlayers);
  });

  var uLbl = document.getElementById('wcUniqueScopeLabel');
  if (uLbl) uLbl.textContent = wcSettings.uniqueScope === 'match' ? '1 Match Penuh' : 'Per Ronde';
  document.querySelectorAll('[data-wc-unique]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-unique') === wcSettings.uniqueScope);
  });

  var minWL = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var minWLLbl = document.getElementById('wcMinWordLenLabel');
  if (minWLLbl) minWLLbl.textContent = minWL + '+ Huruf';
  document.querySelectorAll('[data-wc-minlen]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-minlen'), 10) === minWL);
  });

  var extOn = (typeof wcIsExtremeModeEnabled === 'function') ? wcIsExtremeModeEnabled() : true;
  var extLbl = document.getElementById('wcExtremeModeLabel');
  if (extLbl) extLbl.textContent = extOn ? 'ON (R7+ 11+)' : 'OFF (Maks 7+)';
  document.querySelectorAll('[data-wc-extreme]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-extreme') === (extOn ? 'on' : 'off'));
  });

  var bigLenOn = (typeof wcIsBigLenBadgeEnabled === 'function') ? wcIsBigLenBadgeEnabled() : true;
  var bigLenLbl = document.getElementById('wcBigLenBadgeLabel');
  if (bigLenLbl) bigLenLbl.textContent = bigLenOn ? 'ON (Kanan)' : 'OFF (Baris Atas)';
  document.querySelectorAll('[data-wc-biglen]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-biglen') === (bigLenOn ? 'on' : 'off'));
  });

  var rootOnlyOn = (typeof wcIsRootWordOnlyEnabled === 'function') ? wcIsRootWordOnlyEnabled() : false;
  var rootOnlyLbl = document.getElementById('wcRootWordOnlyLabel');
  if (rootOnlyLbl) rootOnlyLbl.textContent = rootOnlyOn ? 'ON (Kata Dasar)' : 'OFF (Semua Kata)';
  document.querySelectorAll('[data-wc-rootonly]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-rootonly') === (rootOnlyOn ? 'on' : 'off'));
  });

  var marqueeInfoOn = (typeof wcIsKoMarqueeInfoEnabled === 'function') ? wcIsKoMarqueeInfoEnabled() : true;
  var marqueeInfoLbl = document.getElementById('wcKoMarqueeInfoLabel');
  if (marqueeInfoLbl) marqueeInfoLbl.textContent = marqueeInfoOn ? 'ON (Info + Tip)' : 'OFF (KO Saja)';
  document.querySelectorAll('[data-wc-marqueeinfo]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-marqueeinfo') === (marqueeInfoOn ? 'on' : 'off'));
  });

  var lagOn = wcSettings.lagGraceEnabled !== false;
  var lagLbl = document.getElementById('wcLagGraceLabel');
  if (lagLbl) lagLbl.textContent = lagOn ? 'ON (+3 Detik)' : 'OFF (Langsung Clash)';
  document.querySelectorAll('[data-wc-lag]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-lag') === (lagOn ? 'on' : 'off'));
  });

  var aTheme = wcSettings.arenaTheme || 'space';
  var aThemeNames = { space: 'Angkasa Orbit', aquarium: 'Akuarium Cupang', carrom: 'Meja Karambol 3D', constellation: 'Rasi Bintang', station: 'Stasiun Orbit', off: 'OFF (Polos)' };
  var aLbl = document.getElementById('wcArenaThemeLabel');
  if (aLbl) aLbl.textContent = aThemeNames[aTheme] || 'Angkasa Orbit';
  wcSyncSelectValue('wcArenaThemeSelect', aTheme, '');
  document.querySelectorAll('[data-wc-arenatheme]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-arenatheme') === aTheme);
  });
  var aBoxSync = document.getElementById('wcArenaBox');
  if (aBoxSync) {
    aBoxSync.classList.toggle('is-aquarium-arena', aTheme === 'aquarium');
    aBoxSync.classList.toggle('is-carrom-arena', aTheme === 'carrom');
    aBoxSync.classList.toggle('is-space-arena', aTheme !== 'off' && aTheme !== 'aquarium' && aTheme !== 'carrom');
  }

  var sStyle = wcSettings.streakStyle || 'space_evo';
  var sNames = {
    space_evo: 'Evolusi Angkasa',
    alien: 'Alien Kosmik',
    astro: 'Helm Astronot',
    rocket: 'Roket Angkasa',
    ufo: 'Piring Terbang UFO',
    saturn: 'Planet Saturnus',
    evo: 'Evolusi Laut',
    crab: 'Kepiting',
    jelly: 'Ubur-Ubur',
    squid: 'Cumi-Cumi',
    octo: 'Gurita',
    wings: 'Sayap',
    off: 'Badge Saja'
  };
  var sLbl = document.getElementById('wcStreakStyleLabel');
  if (sLbl) sLbl.textContent = sNames[sStyle] || 'Evolusi Angkasa';
  wcSyncSelectValue('wcStreakStyleSelect', sStyle, '');
  document.querySelectorAll('[data-wc-streak]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-streak') === sStyle);
  });

  var mLayout = wcSettings.miniW500Layout || 'A';
  var mNames = { A: 'Opsi A · Bawah', B: 'Opsi B · Atas', C: 'Opsi C · Murni', off: 'OFF' };
  var mLbl = document.getElementById('wcMiniW500Label');
  if (mLbl) mLbl.textContent = mNames[mLayout] || 'Opsi A · Bawah';
  document.querySelectorAll('[data-wc-miniw500]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-miniw500') === mLayout);
  });
  var miniSub = document.getElementById('wcMiniSubControls');
  if (miniSub) miniSub.style.display = (mLayout === 'off') ? 'none' : '';

  var sMode = wcSettings.miniSideGameMode || 'w500';
  var sModeNames = { w500: 'Word 500', anagram: 'Susun Kata', blank: 'Lengkapi Kata', wordle: 'Wordle (6–8H)', mix: 'Acak / Rotasi' };
  var sModeLbl = document.getElementById('wcMiniSideModeLabel');
  if (sModeLbl) sModeLbl.textContent = sModeNames[sMode] || 'Word 500';
  wcSyncSelectValue('wcMiniSideModeSelect', sMode, '');
  document.querySelectorAll('[data-wc-sidemode]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-sidemode') === sMode);
  });
  wcSyncMiniW500HostControls();

  var revSecVal = (typeof wcSettings.miniW500RevealSec === 'number' && !isNaN(wcSettings.miniW500RevealSec))
    ? Math.max(0, Math.min(600, Math.round(wcSettings.miniW500RevealSec)))
    : 60;
  wcSettings.miniW500RevealSec = revSecVal;
  var revLbl = document.getElementById('wcMiniW500RevealLabel');
  if (revLbl) {
    revLbl.textContent = revSecVal === 0
      ? 'Langsung (0s)'
      : (revSecVal === 60 ? '1 Menit (60s)' : (revSecVal === 90 ? '1,5 Menit (90s)' : (revSecVal === 120 ? '2 Menit (120s)' : (revSecVal + ' Detik'))));
  }
  wcSyncSelectValue('wcMiniW500RevealSelect', revSecVal, 's');
  document.querySelectorAll('[data-wc-miniw500-rev]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-miniw500-rev'), 10) === revSecVal);
  });

  wcUpdateBotButtonsUI();
  syncWordClashHostDockUI();
  renderWordClashRuleCategoryPanel();

  var sfxSampleOn = (window.sounds && typeof window.sounds.isWordClashSampleSfxEnabled === 'function')
    ? window.sounds.isWordClashSampleSfxEnabled()
    : true;
  var sfxLbl = document.getElementById('wcSampleSfxLabel');
  if (sfxLbl) sfxLbl.textContent = sfxSampleOn ? 'Sample ON' : 'Sintetis';
  document.querySelectorAll('[data-wc-samplesfx]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-samplesfx') === (sfxSampleOn ? 'on' : 'off'));
  });

  var aqAvOn = (typeof wcAqShowAvatar === 'undefined') ? true : !!wcAqShowAvatar;
  var aqAvStyle = (typeof wcAqAvatarStyle === 'string') ? wcAqAvatarStyle : ((typeof wcAqShowAvatar === 'boolean' && !wcAqShowAvatar) ? 'off' : 'bubble');
  var aqAvLbl = document.getElementById('wcAqAvatarLabel');
  var aqAvNames = { bubble: 'Gelembung Atas', body: 'Di Badan', off: 'Ikan Polos' };
  if (aqAvLbl) aqAvLbl.textContent = aqAvNames[aqAvStyle] || 'Gelembung Atas';
  document.querySelectorAll('[data-wc-aqavatar]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-aqavatar') === aqAvStyle);
  });

  var curShowMode = (typeof wcAqShowMode === 'string') ? wcAqShowMode : 'gacha_vip';
  var showModeNames = { gacha_vip: '1c Gacha + VIP', free: 'Gratis Semua', vip_only: 'Khusus Gifter' };
  var showLbl = document.getElementById('wcAqShowModeLabel');
  if (showLbl) showLbl.textContent = showModeNames[curShowMode] || '1c Gacha + VIP';
  document.querySelectorAll('[data-wc-showmode]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-showmode') === curShowMode);
  });
  var vipRow = document.getElementById('wcAqVipRow');
  if (vipRow) vipRow.style.display = (curShowMode === 'free') ? 'none' : '';
  var curVipCoins = (typeof wcAqVipCoinThreshold === 'number') ? wcAqVipCoinThreshold : 5;
  var vipLbl = document.getElementById('wcAqVipCoinsLabel');
  if (vipLbl) vipLbl.textContent = curVipCoins + ' Koin';
  document.querySelectorAll('[data-wc-vipcoins]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-vipcoins'), 10) === curVipCoins);
  });

  var durRow = document.getElementById('wcAqShowMatchesRow');
  if (durRow) durRow.style.display = (curShowMode === 'free') ? 'none' : '';
  var curMpc = (typeof wcAqShowMatchesPerCoin === 'number') ? wcAqShowMatchesPerCoin : 2;
  var durLbl = document.getElementById('wcAqShowMatchesLabel');
  if (durLbl) {
    var unlimC = Math.max(10, curVipCoins);
    durLbl.textContent = (curMpc === 0)
      ? '1 Sesi Penuh'
      : (curMpc + 'M/c (5c=' + Math.round(5 * curMpc * 1.2) + 'M, ' + unlimC + 'c=1 Sesi)');
  }
  document.querySelectorAll('[data-wc-showmatches]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-showmatches'), 10) === curMpc);
  });

  var likeRow = document.getElementById('wcAqLikeGachaRow');
  if (likeRow) likeRow.style.display = (curShowMode === 'free') ? 'none' : '';
  var curLikeThr = (typeof wcAqLikeGachaThreshold === 'number') ? wcAqLikeGachaThreshold : 150;
  var curLikeMax = (typeof wcAqLikeGachaMaxMatches === 'number' && wcAqLikeGachaMaxMatches > 0) ? wcAqLikeGachaMaxMatches : 3;
  var likeLbl = document.getElementById('wcAqLikeGachaLabel');
  if (likeLbl) {
    likeLbl.textContent = (curLikeThr <= 0) ? 'OFF' : (curLikeThr + ' Like · Maks ' + curLikeMax + 'M');
  }
  document.querySelectorAll('[data-wc-likegacha]').forEach(function(btn) {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-wc-likegacha'), 10) === curLikeThr);
  });

  var curHostBetta = (typeof wcAqHostBettaPref === 'string') ? wcAqHostBettaPref : '';
  var hostSpecObj = (curHostBetta && typeof WC_AQ_HOST_SPECS !== 'undefined' && WC_AQ_HOST_SPECS[curHostBetta])
    ? WC_AQ_HOST_SPECS[curHostBetta]
    : null;
  var hostSel = document.getElementById('wcAqHostBettaSelect');
  if (hostSel) hostSel.value = hostSpecObj ? hostSpecObj.id : '';
  var hostLbl = document.getElementById('wcAqHostBettaLabel');
  if (hostLbl) hostLbl.textContent = hostSpecObj ? hostSpecObj.shortLabel : 'Normal';
}

function wcDetectActiveRulePreset() {
  var enabledKeys = WC_RULE_CATEGORIES.filter(function(c) { return wcIsRuleGroupEnabled(c.key); }).map(function(c) { return c.key; }).sort().join(',');
  for (var pk in WC_RULE_PRESETS) {
    var pSorted = WC_RULE_PRESETS[pk].slice().sort().join(',');
    if (pSorted === enabledKeys) return pk;
  }
  return '';
}

function renderWordClashRuleCategoryPanel() {
  var grid = document.getElementById('wcCatToggleGrid');
  if (!grid) return;

  var rawT1 = wcBuildRuleCandidates(1, true);
  var rawT2 = wcBuildRuleCandidates(3, true);
  var rawT3 = wcBuildRuleCandidates(5, true);

  var counts = {};
  function tally(list, tierKey) {
    for (var i = 0; i < list.length; i++) {
      var g = list[i].ruleGroup || 'alphabet';
      if (!counts[g]) counts[g] = { t1: 0, t2: 0, t3: 0, total: 0 };
      counts[g][tierKey] += 1;
      counts[g].total += 1;
    }
  }
  tally(rawT1, 't1');
  tally(rawT2, 't2');
  tally(rawT3, 't3');

  var sumT1 = 0, sumT2 = 0, sumT3 = 0, enabledCatCount = 0, visibleCatCount = 0;
  var html = '';
  for (var ci = 0; ci < WC_RULE_CATEGORIES.length; ci++) {
    var cat = WC_RULE_CATEGORIES[ci];
    var cInfo = counts[cat.key] || { t1: 0, t2: 0, t3: 0, total: 0 };
    if (cInfo.total === 0) continue; // Hide ID-only categories like Infiks when in EN mode
    visibleCatCount++;
    var isOn = wcIsRuleGroupEnabled(cat.key);
    if (isOn) {
      enabledCatCount++;
      sumT1 += cInfo.t1;
      sumT2 += cInfo.t2;
      sumT3 += cInfo.t3;
    }
    html += '<button type="button" class="wc-cat-chip' + (isOn ? ' is-on' : '') + '" data-wc-cat="' + cat.key + '" onclick="toggleWordClashRuleGroup(\'' + cat.key + '\', event)">'
      + '<span class="wc-cat-left"><span class="wc-cat-dot"></span><span class="wc-cat-name">' + cat.name + '</span></span>'
      + '<span class="wc-cat-cnt">' + cInfo.total + '</span>'
      + '</button>';
  }
  grid.innerHTML = html;

  var sumEl = document.getElementById('wcCatSummaryVal');
  if (sumEl) sumEl.textContent = enabledCatCount + '/' + visibleCatCount + ' · ' + (sumT1 + sumT2 + sumT3) + ' Rule';

  var p1 = document.getElementById('wcCatTier1Pill');
  var p2 = document.getElementById('wcCatTier2Pill');
  var p3 = document.getElementById('wcCatTier3Pill');
  var baseFloor = (typeof wcGetBaseMinWordLen === 'function') ? wcGetBaseMinWordLen() : 5;
  var t2Floor = Math.max(5, baseFloor);
  if (p1) { p1.textContent = 'T1 (' + baseFloor + '+): ' + sumT1; p1.classList.toggle('is-empty', sumT1 === 0); }
  if (p2) { p2.textContent = 'T2 (' + t2Floor + '+): ' + sumT2; p2.classList.toggle('is-empty', sumT2 === 0); }
  if (p3) { p3.textContent = 'T3 (7+/11+): ' + sumT3; p3.classList.toggle('is-empty', sumT3 === 0); }

  var activePreset = wcDetectActiveRulePreset();
  document.querySelectorAll('[data-wc-preset]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-preset') === activePreset);
  });

  var warnEl = document.getElementById('wcCatWarnNote');
  if (warnEl) {
    var emptyT = [];
    if (sumT1 === 0) emptyT.push('Tier 1');
    if (sumT2 === 0) emptyT.push('Tier 2');
    if (sumT3 === 0) emptyT.push('Tier 3');
    if (emptyT.length > 0) {
      warnEl.textContent = emptyT.join(' & ') + ' kosong — ronde tersebut otomatis memakai kategori aktif yang tersedia.';
      warnEl.style.display = 'block';
    } else {
      warnEl.style.display = 'none';
    }
  }
}

function setWordClashRuleGroup(groupKey, enabled) {
  if (!groupKey) return;
  var wantOn = !!enabled;
  if (wcIsRuleGroupEnabled(groupKey) === wantOn) return;
  toggleWordClashRuleGroup(groupKey, null);
}
window.setWordClashRuleGroup = setWordClashRuleGroup;

function toggleWordClashRuleGroup(groupKey, e) {
  if (e) e.stopPropagation();
  if (!groupKey) return;
  if (wcIsRuleGroupEnabled(groupKey)) {
    // Guard: keep at least 1 category that actually has rules in current language enabled
    var rawAll = wcBuildRuleCandidates(1, true).concat(wcBuildRuleCandidates(3, true)).concat(wcBuildRuleCandidates(5, true));
    var remainingGroups = new Set();
    for (var i = 0; i < rawAll.length; i++) {
      var g = rawAll[i].ruleGroup || 'alphabet';
      if (g !== groupKey && wcIsRuleGroupEnabled(g)) remainingGroups.add(g);
    }
    if (remainingGroups.size === 0) {
      var warnEl = document.getElementById('wcCatWarnNote');
      if (warnEl) {
        warnEl.textContent = 'Minimal 1 kategori harus tetap aktif agar game bisa berjalan.';
        warnEl.style.display = 'block';
      }
      if (typeof showToast === 'function') showToast('Minimal 1 kategori rule harus tetap aktif!', 1800);
      return;
    }
    wcDisabledRuleGroups.add(groupKey);
  } else {
    wcDisabledRuleGroups.delete(groupKey);
  }
  wcSaveDisabledRuleGroups();
  renderWordClashRuleCategoryPanel();
}

function applyWordClashRulePreset(presetKey, e) {
  if (e) e.stopPropagation();
  var keepList = WC_RULE_PRESETS[presetKey];
  if (!keepList) return;
  var keepSet = new Set(keepList);
  wcDisabledRuleGroups.clear();
  for (var i = 0; i < WC_RULE_CATEGORIES.length; i++) {
    var k = WC_RULE_CATEGORIES[i].key;
    if (!keepSet.has(k)) wcDisabledRuleGroups.add(k);
  }
  wcSaveDisabledRuleGroups();
  renderWordClashRuleCategoryPanel();
  var labels = { all: 'Semua Kategori', casual: 'Preset Santai', antidict: 'Preset Anti-Kamus', pola: 'Preset Pola & Keyboard' };
  if (typeof showToast === 'function') showToast('Filter Rule: ' + (labels[presetKey] || presetKey), 1600);
}

var wcActiveSettingsTab = 'arena';
function setWordClashSettingsTab(tabKey, e) {
  if (e) e.stopPropagation();
  var valid = (tabKey === 'mini' || tabKey === 'rules') ? tabKey : 'arena';
  wcActiveSettingsTab = valid;
  document.querySelectorAll('[data-wc-settab]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-settab') === valid);
  });
  document.querySelectorAll('[data-wc-setpane]').forEach(function(pane) {
    pane.classList.toggle('active', pane.getAttribute('data-wc-setpane') === valid);
  });
}

function setWordClashJoinMode(mode, e) {
  if (e) e.stopPropagation();
  wcSettings.joinMode = (mode === 'lobby') ? 'lobby' : 'auto';
  wcSaveSettings();
  syncWordClashSettingsUI();
  resetWordClashArena();
}

function setWordClashJoinKeyword(rawVal, e) {
  if (e) e.stopPropagation();
  var kws = wcParseJoinKeywords(rawVal);
  wcSettings.joinKeyword = kws.join(', ');
  wcSaveSettings();
  syncWordClashSettingsUI();
  var kwInp = document.getElementById('wcJoinKeywordInput');
  if (kwInp) kwInp.value = (kws[0] === '*') ? 'BEBAS' : wcSettings.joinKeyword;
  if (wcPhase === 'lobby') {
    var titleEl = document.getElementById('wcRuleTitle');
    if (titleEl) titleEl.innerHTML = wcFormatRuleTitleHtml('KETIK ' + wcFormatJoinKeywordsTitle() + ' UNTUK IKUT');
    wcRefreshLobbySubText();
  }
  if (typeof showToast === 'function') {
    showToast('Join Lobby: ' + (kws[0] === '*' ? 'Bebas (2 Kata)' : kws.join(' / ')), 1600);
  }
}

function setWordClashLobbyDuration(sec, e) {
  if (e) e.stopPropagation();
  wcSettings.lobbyDuration = Math.max(5, Math.min(120, parseInt(sec, 10) || 15));
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcPhase === 'lobby' && wcSettings.joinMode === 'auto' && !wcBotDemoActive) {
    wcLobbyDurationMs = wcSettings.lobbyDuration * 1000;
    wcLobbyStartTs = performance.now();
    wcRefreshLobbySubText();
  }
}

function setWordClashBaseTime(sec, e) {
  if (e) e.stopPropagation();
  wcSettings.baseDuration = Math.max(10, Math.min(60, parseInt(sec, 10) || 25));
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcPhase === 'playing' && wcRoundNumber === 1) {
    wcMaxTime = wcSettings.baseDuration;
    wcTimeLeft = wcSettings.baseDuration;
  }
}

function setWordClashTimeStep(sec, e) {
  if (e) e.stopPropagation();
  wcSettings.timeStep = Math.max(0, Math.min(10, parseInt(sec, 10) || 0));
  wcSaveSettings();
  syncWordClashSettingsUI();
}

function setWordClashMinTime(sec, e) {
  if (e) e.stopPropagation();
  wcSettings.minDuration = Math.max(5, Math.min(30, parseInt(sec, 10) || 10));
  wcSaveSettings();
  syncWordClashSettingsUI();
}

function setWordClashMaxPlayers(cnt, e) {
  if (e) e.stopPropagation();
  wcSettings.maxPlayers = Math.max(6, Math.min(50, parseInt(cnt, 10) || 30));
  wcSaveSettings();
  syncWordClashSettingsUI();
  wcUpdateHud();
}

function setWordClashUniqueScope(scope, e) {
  if (e) e.stopPropagation();
  wcSettings.uniqueScope = (scope === 'match') ? 'match' : 'round';
  wcSaveSettings();
  syncWordClashSettingsUI();
  var scopeEl = document.getElementById('wcRuleScopeTag');
  if (scopeEl) scopeEl.textContent = wcSettings.uniqueScope === 'match' ? '1× PER MATCH' : 'TANPA DOBEL';
}

function setWordClashMinWordLen(len, e) {
  if (e) e.stopPropagation();
  var parsed = parseInt(len, 10);
  wcSettings.minWordLen = isNaN(parsed) ? 5 : Math.max(3, Math.min(6, parsed));
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast('Min. Panjang Huruf: ' + wcSettings.minWordLen + '+ Huruf', 1600);
  }
}

function setWordClashExtremeMode(enabled, e) {
  if (e) e.stopPropagation();
  wcSettings.extremeMode = !!enabled;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast(wcSettings.extremeMode ? 'Mode Ekstrem (R7+ 11+): ON' : 'Mode Ekstrem: OFF (R7+ tetap 7+)', 1800);
  }
}

function setWordClashBigLenBadge(enabled, e) {
  if (e) e.stopPropagation();
  wcSettings.bigLenBadge = !!enabled;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof wcCurrentRule !== 'undefined' && wcCurrentRule && typeof wcApplyRuleLenDisplay === 'function') {
    wcApplyRuleLenDisplay(wcCurrentRule);
  }
  if (typeof showToast === 'function') {
    showToast(wcSettings.bigLenBadge ? 'Label Panjang Besar: ON (Kanan)' : 'Label Panjang Besar: OFF (Baris Atas)', 1600);
  }
}

function setWordClashRootWordOnly(enabled, e) {
  if (e) e.stopPropagation();
  wcSettings.rootWordOnly = !!enabled;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof wcCurrentRule !== 'undefined' && wcCurrentRule && typeof wcApplyRuleLenDisplay === 'function') {
    wcApplyRuleLenDisplay(wcCurrentRule);
  }
  if (typeof showToast === 'function') {
    showToast(wcSettings.rootWordOnly ? 'Wajib Kata Dasar KBBI: ON' : 'Wajib Kata Dasar KBBI: OFF', 1600);
  }
}

function setWordClashKoMarqueeInfo(enabled, e) {
  if (e) e.stopPropagation();
  wcSettings.showKoMarqueeInfo = !!enabled;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof renderWordClashKoMarquee === 'function') renderWordClashKoMarquee();
  if (typeof showToast === 'function') {
    showToast(wcSettings.showKoMarqueeInfo ? 'Teks Info Marquee: ON' : 'Teks Info Marquee: OFF (KO Saja)', 1600);
  }
}

function setWordClashLagGrace(enabled, e) {
  if (e) e.stopPropagation();
  wcSettings.lagGraceEnabled = !!enabled;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (!wcSettings.lagGraceEnabled && wcPhase === 'lag_grace') {
    wcStartBattlePhase();
  }
  if (typeof showToast === 'function') {
    showToast(wcSettings.lagGraceEnabled ? 'Bonus Jeda Lag (+3s): ON' : 'Bonus Jeda Lag: OFF (Langsung Clash)', 1600);
  }
}

function setWordClashArenaTheme(theme, e) {
  if (e) e.stopPropagation();
  var prevTheme = wcSettings.arenaTheme || 'space';
  var valid = { space: 'Angkasa Orbit', aquarium: 'Akuarium Cupang', carrom: 'Meja Karambol 3D', constellation: 'Rasi Bintang', station: 'Stasiun Orbit', off: 'OFF (Polos)' };
  wcSettings.arenaTheme = valid[theme] ? theme : 'space';
  wcCanvasRectFrame = 0;
  if (wcSettings.arenaTheme === 'aquarium') {
    wcAqEnsureInited();
    wcAqClampPlayersToTank();
  } else if (wcSettings.arenaTheme === 'carrom') {
    if (typeof wcCarromClampPlayersToBoard === 'function') wcCarromClampPlayersToBoard();
  } else if (prevTheme === 'aquarium' || prevTheme === 'carrom') {
    wcAqClampPlayersToCircle();
  }
  if (typeof renderWordClashKoMarquee === 'function') renderWordClashKoMarquee();
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast('Latar Arena: ' + valid[wcSettings.arenaTheme], 1500);
  }
}

function setWordClashStreakStyle(style, e) {
  if (e) e.stopPropagation();
  var valid = {
    space_evo: 'Evolusi Angkasa',
    alien: 'Alien Kosmik',
    astro: 'Helm Astronot',
    rocket: 'Roket Angkasa',
    ufo: 'Piring Terbang UFO',
    saturn: 'Planet Saturnus',
    evo: 'Evolusi Laut',
    crab: 'Kepiting Chibi',
    jelly: 'Ubur-Ubur',
    squid: 'Cumi-Cumi Chibi',
    octo: 'Gurita Chibi',
    wings: 'Sayap Berlapis',
    off: 'Badge Saja (OFF)'
  };
  wcSettings.streakStyle = valid[style] ? style : 'space_evo';
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast('Visual Streak: ' + valid[wcSettings.streakStyle], 1600);
  }
}

function setWordClashMiniW500Layout(mode, e) {
  if (e) e.stopPropagation();
  var valid = { A: 'Opsi A (Bawah 2-Kolom)', B: 'Opsi B (Atas 3-Kolom)', C: 'Opsi C (Bawah Murni)', off: 'OFF' };
  wcSettings.miniW500Layout = valid[mode] ? mode : 'A';
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcSettings.miniW500Layout === 'off') {
    wcStopMiniW500Timers();
    wcSyncMiniW500Placement();
  } else {
    wcInitMiniW500Puzzle(false);
  }
  if (typeof showToast === 'function') {
    showToast('Mini Word 500: ' + valid[wcSettings.miniW500Layout], 1600);
  }
}

function setWordClashMiniSideGameMode(mode, e) {
  if (e) e.stopPropagation();
  var valid = { w500: 'Word 500', anagram: 'Susun Kata', blank: 'Lengkapi Kata', wordle: 'Wordle (6–8H)', mix: 'Acak / Rotasi' };
  wcSettings.miniSideGameMode = valid[mode] ? mode : 'w500';
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcSettings.miniW500Layout !== 'off') {
    wcInitMiniW500Puzzle(true);
  }
  if (typeof showToast === 'function') {
    showToast('Mini Side-Game: ' + valid[wcSettings.miniSideGameMode], 1600);
  }
}

function setWordClashSampleSfx(enabled, e) {
  if (e) e.stopPropagation();
  var on = !!enabled;
  if (window.sounds && typeof window.sounds.setWordClashSampleSfx === 'function') {
    window.sounds.setWordClashSampleSfx(on);
  }
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast(on ? 'SFX Word Clash: Sample Realistis (ON)' : 'SFX Word Clash: Sintetis Ringan (OFF)', 1700);
  }
}
window.setWordClashSampleSfx = setWordClashSampleSfx;

function setWordClashAqAvatar(mode, e) {
  if (e) e.stopPropagation();
  var style = (mode === 'bubble' || mode === 'body' || mode === 'off')
    ? mode
    : (mode ? 'bubble' : 'off');
  wcAqAvatarStyle = style;
  wcAqShowAvatar = (style !== 'off');
  try {
    localStorage.setItem('wc_aq_avatar_style', style);
    localStorage.setItem('wc_aq_show_avatar', wcAqShowAvatar ? 'true' : 'false');
  } catch (err) {}
  syncWordClashSettingsUI();
  var labels = { bubble: 'Gelembung Air di Atas Kepala', body: 'Foto di Badan Ikan', off: 'Ikan Polos (Tanpa Foto)' };
  if (typeof showToast === 'function') {
    showToast('Avatar Akuarium: ' + (labels[style] || style), 1800);
  }
}
window.setWordClashAqAvatar = setWordClashAqAvatar;

function setWordClashShowMode(mode, e) {
  if (e) e.stopPropagation();
  var valid = (mode === 'free' || mode === 'vip_only' || mode === 'gacha_vip') ? mode : 'gacha_vip';
  wcAqShowMode = valid;
  try { localStorage.setItem('wc_aq_show_mode', valid); } catch (err) {}
  syncWordClashSettingsUI();
  if (typeof renderWordClashKoMarquee === 'function') renderWordClashKoMarquee();
  var labels = {
    gacha_vip: 'Cupang Kontes: 1c Gacha + VIP Pilih (' + (typeof wcAqVipCoinThreshold === 'number' ? wcAqVipCoinThreshold : 5) + 'c)',
    free: 'Cupang Kontes: Gratis Semua (!ikan)',
    vip_only: 'Cupang Kontes: Khusus Gifter (' + (typeof wcAqVipCoinThreshold === 'number' ? wcAqVipCoinThreshold : 5) + 'c+)'
  };
  if (typeof showToast === 'function') showToast(labels[valid], 2000);
}
window.setWordClashShowMode = setWordClashShowMode;

function setWordClashVipCoins(coins, e) {
  if (e) e.stopPropagation();
  var n = parseInt(coins, 10);
  if ([1, 5, 10, 20, 50].indexOf(n) === -1) n = 5;
  wcAqVipCoinThreshold = n;
  try { localStorage.setItem('wc_aq_vip_coins', String(n)); } catch (err) {}
  syncWordClashSettingsUI();
  if (typeof renderWordClashKoMarquee === 'function') renderWordClashKoMarquee();
  if (typeof showToast === 'function') {
    showToast('Ambang VIP Pilih Cupang Kontes: ' + n + ' Koin', 1800);
  }
}

function setWordClashVipShowcaseMode(mode, e) {
  if (e) e.stopPropagation();
  var valid = (mode === 'auto' || mode === 'on' || mode === 'off') ? mode : 'auto';
  if (typeof wcAqVipShowcaseMode !== 'undefined') wcAqVipShowcaseMode = valid;
  try { localStorage.setItem('wc_aq_vip_showcase_mode', valid); } catch (err) {}
  var lbl = document.getElementById('wcAqVipShowcaseLabel');
  var names = { auto: 'Auto Lobi', on: 'Pamerkan ON', off: 'OFF' };
  if (lbl) lbl.textContent = names[valid] || 'Auto Lobi';
  document.querySelectorAll('[data-wc-vipshowcase]').forEach(function(btn) {
    btn.classList.toggle('active', btn.getAttribute('data-wc-vipshowcase') === valid);
  });
  if (typeof showToast === 'function') {
    showToast('Pameran VIP 3D: ' + (names[valid] || valid), 1800);
  }
}
window.setWordClashVipCoins = setWordClashVipCoins;

function setWordClashShowMatches(rate, e) {
  if (e) e.stopPropagation();
  var n = parseInt(rate, 10);
  if ([0, 1, 2, 3, 5].indexOf(n) === -1) n = 2;
  wcAqShowMatchesPerCoin = n;
  try { localStorage.setItem('wc_aq_show_matches_per_coin', String(n)); } catch (err) {}
  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    var unlimC = Math.max(10, (typeof wcAqVipCoinThreshold === 'number' ? wcAqVipCoinThreshold : 5));
    var msg = (n === 0)
      ? 'Durasi Cupang Gift: 1 Sesi Penuh (Unlimited)'
      : ('Durasi Cupang Gift: ' + n + ' Match/koin (5c = ' + Math.round(5 * n * 1.2) + 'M, ' + unlimC + 'c+ = 1 Sesi)');
    showToast(msg, 2200);
  }
}
window.setWordClashShowMatches = setWordClashShowMatches;

function setWordClashLikeGacha(threshold, e) {
  if (e) e.stopPropagation();
  var n = parseInt(threshold, 10);
  if ([0, 50, 100, 150, 200, 300, 500].indexOf(n) === -1) n = 150;
  wcAqLikeGachaThreshold = n;
  try { localStorage.setItem('wc_aq_like_gacha_threshold', String(n)); } catch (err) {}
  syncWordClashSettingsUI();
  if (typeof renderWordClashKoMarquee === 'function') renderWordClashKoMarquee();
  if (typeof showToast === 'function') {
    var maxM = (typeof wcAqLikeGachaMaxMatches === 'number' && wcAqLikeGachaMaxMatches > 0) ? wcAqLikeGachaMaxMatches : 3;
    var msg = (n <= 0)
      ? 'Tap-Tap Like Gacha Cupang Kontes: OFF'
      : ('Tap-Tap Like Gacha: tiap ' + n + ' Like = Gacha 16 Cupang Kontes (Kelipatan, maks ' + maxM + 'M)');
    showToast(msg, 2200);
  }
}
window.setWordClashLikeGacha = setWordClashLikeGacha;

function testWordClashShowGacha(e) {
  if (e) e.stopPropagation();
  if (typeof wcAqHandleGiftEvent !== 'function') return;
  var aliveList = (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers))
    ? wcPlayers.filter(function(p) { return p && p.alive; })
    : [];
  if (aliveList.length === 0) {
    if (typeof showToast === 'function') showToast('Aktifkan Bot Demo atau tunggu pemain masuk dulu untuk uji Gacha!', 2200);
    return;
  }
  var pick = aliveList[Math.floor(Math.random() * aliveList.length)];
  var prevMode = wcAqShowMode;
  if (wcAqShowMode === 'vip_only') {
    wcAqHandleGiftEvent({ uniqueId: pick.id, nickname: pick.name }, wcAqVipCoinThreshold);
  } else {
    wcAqHandleGiftEvent({ uniqueId: pick.id, nickname: pick.name }, 1);
  }
  wcAqShowMode = prevMode;
}
window.testWordClashShowGacha = testWordClashShowGacha;

function setWordClashHostBetta(specId, e) {
  if (e) e.stopPropagation();
  var chosen = (typeof wcAqSetHostBettaPref === 'function') ? wcAqSetHostBettaPref(specId) : '';
  var spec = (chosen && typeof WC_AQ_HOST_SPECS !== 'undefined' && WC_AQ_HOST_SPECS[chosen])
    ? WC_AQ_HOST_SPECS[chosen]
    : null;

  // Apply immediately to live Host player in aquarium (or clear Host's active show override)
  var hostPlayer = null;
  if (typeof wcPlayers !== 'undefined' && Array.isArray(wcPlayers) && typeof wcAqIsHostUser === 'function') {
    for (var hi = 0; hi < wcPlayers.length; hi++) {
      var hp = wcPlayers[hi];
      if (hp && hp.alive && wcAqIsHostUser(hp.id, hp)) {
        hostPlayer = hp;
        break;
      }
    }
  }
  var hostKeys = [];
  if (hostPlayer && hostPlayer.id) hostKeys.push(String(hostPlayer.id).toLowerCase());
  if (typeof lastUsername === 'string' && lastUsername.trim()) {
    hostKeys.push(lastUsername.replace(/^@+/, '').trim().toLowerCase());
  }
  hostKeys.push('host', 'host_offline', 'indofinity_host');

  if (typeof wcAqUserShowBetta !== 'undefined' && wcAqUserShowBetta) {
    for (var ki = 0; ki < hostKeys.length; ki++) {
      if (spec) wcAqUserShowBetta[hostKeys[ki]] = spec.id;
      else if (WC_AQ_HOST_SPECS && WC_AQ_HOST_SPECS[wcAqUserShowBetta[hostKeys[ki]]]) {
        delete wcAqUserShowBetta[hostKeys[ki]];
      }
    }
  }

  if (spec && typeof wcAqApplyShowEffects === 'function') {
    var fxX = hostPlayer ? hostPlayer.x : (typeof WC_AQ_TANK !== 'undefined' ? (WC_AQ_TANK.x + WC_AQ_TANK.w * 0.5) : 180);
    var fxY = hostPlayer ? hostPlayer.y : (typeof WC_AQ_WATER_TOP !== 'undefined' ? (WC_AQ_WATER_TOP + 42) : 100);
    wcAqApplyShowEffects(spec, hostPlayer, 'HOST: ' + spec.shortLabel + '!', fxX, fxY);
  }

  syncWordClashSettingsUI();
  if (typeof showToast === 'function') {
    showToast(spec ? ('Cupang Host Aktif: ' + spec.label) : 'Cupang Host kembali ke Normal', 2000);
  }
}
window.setWordClashHostBetta = setWordClashHostBetta;

function testWordClashSampleSfx(e) {
  if (e) e.stopPropagation();
  if (!window.sounds) return;
  if (typeof window.sounds.preloadWordClashSamples === 'function') {
    window.sounds.preloadWordClashSamples();
  }
  var isAq = (typeof wcIsAquariumTheme === 'function') && wcIsAquariumTheme();
  if (isAq) {
    window.sounds.playWordClashAquariumSafe(2);
    setTimeout(function() {
      if (window.sounds) window.sounds.playWordClashAquariumBite();
    }, 260);
    setTimeout(function() {
      if (window.sounds) window.sounds.playWordClashAquariumDivider();
    }, 520);
  } else {
    window.sounds.playWordClashSafe(2);
    setTimeout(function() {
      if (window.sounds) window.sounds.playWordClashRuleLock();
    }, 260);
    setTimeout(function() {
      if (window.sounds) window.sounds.playWordClashBattleStart();
    }, 580);
  }
}
window.testWordClashSampleSfx = testWordClashSampleSfx;

function setWordClashMiniW500RevealSec(sec, e) {
  if (e) e.stopPropagation();
  var parsed = parseInt(sec, 10);
  var val = isNaN(parsed) ? 60 : Math.max(0, Math.min(600, parsed));
  wcSettings.miniW500RevealSec = val;
  wcSaveSettings();
  syncWordClashSettingsUI();
  if (wcSettings.miniW500Layout !== 'off' && wcMiniW500.secret && wcMiniW500.state !== 'win' && wcMiniW500.state !== 'win_reveal' && wcMiniW500.state !== 'host_reveal') {
    if (val === 0) {
      var wasBlind = wcMiniW500.blindRemainSec > 0;
      wcMiniW500.blindRemainSec = 0;
      wcMiniW500.justRevealed = wasBlind;
      wcRenderMiniW500Card();
      if (wasBlind) setTimeout(function() { wcMiniW500.justRevealed = false; }, 450);
    } else if (wcMiniW500.blindRemainSec > val || wcMiniW500.blindRemainSec === 0) {
      wcMiniW500.blindRemainSec = val;
      wcMiniW500.justRevealed = false;
      wcRenderMiniW500Card();
    }
  }
  if (typeof showToast === 'function') {
    showToast('Reveal Warna Word 500: ' + (val === 0 ? 'Langsung' : (val + ' detik')), 1600);
  }
}

