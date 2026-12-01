export const runtime = {
    loginState: { logged: false, code: '' },
    isPlaying: false,
    autoPlayRunId: 0,
    routeGuard: { listenRoute: true },
    paperData: {},
    answerMode: null,
    cachedPaperSubjectList: null,
    alerted: 0,
    boundAnswerNavElements: new WeakSet(),
};
