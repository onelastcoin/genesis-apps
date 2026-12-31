export default {
  "version": "0.1.0",
  "about": "Measures and poses of the block hand. Copy of record. Everything after 'export default' is plain JSON, so New Challenger (Genesis) reads the same numbers through tools/sync_cartridge.py. A hand is about 1.1 long from the wrist (y 0) to the tip of the straight middle finger, pointing down; +x is the back of the left hand, +z the index side. curl: degrees at the three joints of each finger, from the index. thumb: for each of its two blocks, degrees out to the side (90 is a thumbs up, below 0 points at the little finger) and degrees towards the palm.",
  "palm": {"outline": [[-0.27, 0], [0.25, 0], [0.44, -0.17], [0.49, -0.27], [0.46, -0.5], [-0.46, -0.46], [-0.45, -0.24]], "back": 0.1, "top": [0.21, 0.86], "belly": -0.17},
  "wrist": {"from": 0.1, "to": -0.06, "half": [0.17, 0.25]},
  "fingers": {"knuckle": [0.02, -0.47], "half": [0.125, 0.101], "blocks": [0.215, 0.175, 0.15], "taper": [0.93, 0.94], "at": [[0.36, 1.12], [0.125, 1.2], [-0.115, 1.15], [-0.35, 1]]},
  "thumb": {"root": [-0.05, -0.2, 0.43], "blocks": [0.27, 0.22], "half": [[0.125, 0.118], [0.114, 0.108]], "taper": 0.94},
  "soft": 0.02,
  "poses": {
    "relaxed": {"line": "Hangs at rest", "curl": [[14, 20, 14], [18, 24, 16], [22, 28, 18], [27, 32, 20]], "thumb": [[34, 7], [19, 20]]},
    "open": {"line": "Flat, fingers straight", "curl": [[2, 3, 2], [0, 2, 2], [2, 3, 2], [4, 4, 3]], "thumb": [[50, 4], [44, 4]]},
    "closed": {"line": "Closed, but the fingers still show from the front", "curl": [[2, 66, 62], [4, 72, 62], [6, 76, 62], [9, 78, 62]], "thumb": [[24, 6.8], [13.2, 31.8]]},
    "fist": {"line": "Tight fist, thumb across", "curl": [[74, 88, 60], [76, 90, 60], [78, 90, 60], [80, 90, 60]], "thumb": [[13, 62], [-62, 34]]},
    "grip": {"line": "Round a handle: a gun, an axe, a bar", "curl": [[24, 84, 62], [28, 86, 62], [30, 88, 62], [33, 88, 62]], "thumb": [[14, 7], [8, 29.2]]},
    "cup": {"line": "Holds from below, or takes something", "curl": [[34, 30, 22], [36, 32, 24], [38, 34, 24], [42, 36, 26]], "thumb": [[44, 28], [22, 46]]},
    "point": {"line": "Index finger out", "curl": [[2, 4, 3], [72, 88, 60], [76, 90, 60], [78, 90, 60]], "thumb": [[13, 62], [-62, 34]]},
    "thumbs-up": {"line": "Fist with the thumb out", "curl": [[74, 88, 60], [76, 90, 60], [78, 90, 60], [80, 90, 60]], "thumb": [[80, -4], [92, -8]]},
    "two": {"line": "Two fingers up", "curl": [[2, 4, 3], [0, 3, 3], [76, 90, 60], [78, 90, 60]], "thumb": [[13, 64], [-72, 34]]}
  },
  "gloves": {
    "bare": {"line": "Skin only", "cloth": []},
    "fingerless": {"line": "Cloth up to the first finger joint", "cloth": ["wrist", "palm", "finger1", "thumb1"]},
    "full": {"line": "Cloth everywhere", "cloth": ["wrist", "palm", "finger1", "finger2", "finger3", "thumb1", "thumb2"]}
  }
}
