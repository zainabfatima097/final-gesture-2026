function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
}

function fingerExtended(hand, tip, pip) {
    return dist(hand[0], hand[tip]) > dist(hand[0], hand[pip]) * 1.12;
}

export function recognizeGesture(hand) {
    if (!hand || hand.length !== 21) return "NONE";

    const thumbTip = hand[4];
    const indexTip = hand[8];
    const middleTip = hand[12];

    const palm = dist(hand[0], hand[9]) || 0.01;

    const index = fingerExtended(hand, 8, 6);
    const middle = fingerExtended(hand, 12, 10);
    const ring = fingerExtended(hand, 16, 14);
    const pinky = fingerExtended(hand, 20, 18);

    const count = [index, middle, ring, pinky].filter(Boolean).length;

    const thumbIndexGap = dist(thumbTip, indexTip);
    const thumbMiddleGap = dist(thumbTip, middleTip);
    const pinchIndexThumb = thumbIndexGap < palm * 0.36;

    if (count === 4) return "OPEN_PALM";

    if (pinchIndexThumb && middle && ring && pinky) return "CHEF_KISS";

    if (pinchIndexThumb && !ring && !pinky && thumbMiddleGap < palm * 0.58) {
        return "FINGER_HEART";
    }

    if (pinchIndexThumb && !middle && !ring && !pinky) return "PINCH";

    if (index && !middle && !ring && pinky) return "TEA_SPILL";

    if (index && middle && ring && !pinky) return "W_SIGN";

    if (index && !middle && !ring && !pinky) {
        const wristToThumb = dist(hand[0], thumbTip);
        return wristToThumb > palm * 0.80 ? "L_SIGN" : "INDEX";
    }

    if (count === 0) return "FIST";

    return "NONE";
}

export function getHandPosition(hand) {
    return { x: hand[9].x, y: hand[9].y, z: hand[9].z };
}