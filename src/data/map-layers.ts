// Auto-extracted from Figma node 198:5672 (880x680 responsive canvas) — do not edit manually.
export interface MapInsetStyle {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  width?: string;
  height?: string;
}

export interface MapSprite {
  name?: string;
  src: string;
  boxStyle: MapInsetStyle;
  innerStyle: MapInsetStyle;
}

export interface MapObjectLayer {
  id: string;
  boxStyle: MapInsetStyle;
  sprites: MapSprite[];
  marker: {
    name: string;
    boxLeftPct: string;
    boxTopPct: string;
    canvasCenterLeftPct: number;
    canvasCenterTopPct: number;
  };
}

export const mapRoadsLayer: { boxStyle: MapInsetStyle; sprites: MapSprite[] } = {
  "boxStyle": {
    "top": "0",
    "right": "17.95%",
    "bottom": "0",
    "left": "9.32%"
  },
  "sprites": [
    {
      "name": "path_01",
      "src": "/assets/map/path01-f9aff7a489.svg",
      "boxStyle": {
        "top": "0",
        "right": "4.06%",
        "bottom": "0",
        "left": "37.5%"
      },
      "innerStyle": {
        "top": "-1.65%",
        "right": "-3%",
        "bottom": "-1.65%",
        "left": "-3%"
      }
    },
    {
      "name": "path_02",
      "src": "/assets/map/path02-442c9a283c.svg",
      "boxStyle": {
        "top": "61.76%",
        "right": "0",
        "bottom": "9.12%",
        "left": "90.94%"
      },
      "innerStyle": {
        "top": "-5.2%",
        "right": "-17.76%",
        "bottom": "-5.2%",
        "left": "-17.76%"
      }
    },
    {
      "name": "path_03",
      "src": "/assets/map/path03-ddda350338.svg",
      "boxStyle": {
        "top": "61.47%",
        "right": "6.25%",
        "bottom": "37.5%",
        "left": "53.75%"
      },
      "innerStyle": {
        "top": "-120.37%",
        "right": "-3.29%",
        "bottom": "-120.36%",
        "left": "-3.29%"
      }
    },
    {
      "name": "path_04",
      "src": "/assets/map/path04-2c7597fb5c.svg",
      "boxStyle": {
        "top": "55%",
        "right": "54.37%",
        "bottom": "40.49%",
        "left": "1.88%"
      },
      "innerStyle": {
        "top": "-27.46%",
        "right": "-3.01%",
        "bottom": "-27.45%",
        "left": "-3.01%"
      }
    },
    {
      "name": "path_05",
      "src": "/assets/map/path05-82d65bd1ce.svg",
      "boxStyle": {
        "top": "41.18%",
        "right": "29.69%",
        "bottom": "53.24%",
        "left": "41.88%"
      },
      "innerStyle": {
        "top": "-19.71%",
        "right": "-4.12%",
        "bottom": "-19.71%",
        "left": "-4.12%"
      }
    },
    {
      "name": "path_06",
      "src": "/assets/map/path06-5ac9e7f82c.svg",
      "boxStyle": {
        "top": "25.29%",
        "right": "54.69%",
        "bottom": "72.65%",
        "left": "40.94%"
      },
      "innerStyle": {
        "top": "-60.2%",
        "right": "-30.1%",
        "bottom": "-60.2%",
        "left": "-30.1%"
      }
    },
    {
      "name": "path_07",
      "src": "/assets/map/path07-75a4109bc5.svg",
      "boxStyle": {
        "top": "0",
        "right": "4.06%",
        "bottom": "0",
        "left": "37.5%"
      },
      "innerStyle": {
        "top": "-1.24%",
        "right": "-2.25%",
        "bottom": "-1.24%",
        "left": "-2.25%"
      }
    },
    {
      "name": "path_08",
      "src": "/assets/map/path08-593ccfc002.svg",
      "boxStyle": {
        "top": "61.76%",
        "right": "0",
        "bottom": "9.12%",
        "left": "90.94%"
      },
      "innerStyle": {
        "top": "-3.78%",
        "right": "-12.91%",
        "bottom": "-3.78%",
        "left": "-12.92%"
      }
    },
    {
      "name": "path_09",
      "src": "/assets/map/path09-5e36cad5f6.svg",
      "boxStyle": {
        "top": "61.47%",
        "right": "6.25%",
        "bottom": "37.5%",
        "left": "54.22%"
      },
      "innerStyle": {
        "top": "-86.93%",
        "right": "-2.41%",
        "bottom": "-86.93%",
        "left": "-2.41%"
      }
    },
    {
      "name": "path_10",
      "src": "/assets/map/path10-5c6116e6d2.svg",
      "boxStyle": {
        "top": "55%",
        "right": "54.37%",
        "bottom": "40.49%",
        "left": "1.88%"
      },
      "innerStyle": {
        "top": "-19.83%",
        "right": "-2.17%",
        "bottom": "-19.83%",
        "left": "-2.17%"
      }
    },
    {
      "name": "path_11",
      "src": "/assets/map/path11-86b4e76954.svg",
      "boxStyle": {
        "top": "41.18%",
        "right": "29.69%",
        "bottom": "53.24%",
        "left": "41.88%"
      },
      "innerStyle": {
        "top": "-13.55%",
        "right": "-2.83%",
        "bottom": "-13.55%",
        "left": "-2.83%"
      }
    },
    {
      "name": "path_12",
      "src": "/assets/map/path12-1a72e61d09.svg",
      "boxStyle": {
        "top": "25.29%",
        "right": "54.69%",
        "bottom": "72.65%",
        "left": "40.94%"
      },
      "innerStyle": {
        "top": "-43.47%",
        "right": "-21.74%",
        "bottom": "-43.47%",
        "left": "-21.74%"
      }
    },
    {
      "name": "path_13",
      "src": "/assets/map/path13-f733870846.svg",
      "boxStyle": {
        "top": "0",
        "right": "4.06%",
        "bottom": "0",
        "left": "37.5%"
      },
      "innerStyle": {
        "top": "-0.1%",
        "right": "-0.19%",
        "bottom": "-0.1%",
        "left": "-0.19%"
      }
    },
    {
      "name": "path_14",
      "src": "/assets/map/path14-8b5865fd2f.svg",
      "boxStyle": {
        "top": "16.47%",
        "right": "59.06%",
        "bottom": "72.94%",
        "left": "11.56%"
      },
      "innerStyle": {
        "top": "-2.08%",
        "right": "-0.8%",
        "bottom": "-2.08%",
        "left": "-0.8%"
      }
    },
    {
      "name": "path_15",
      "src": "/assets/map/path15-c7d2ca47bd.svg",
      "boxStyle": {
        "top": "21.76%",
        "right": "70.31%",
        "bottom": "75.29%",
        "left": "27.81%"
      },
      "innerStyle": {
        "top": "-7.49%",
        "right": "-12.48%",
        "bottom": "-7.49%",
        "left": "-12.48%"
      }
    },
    {
      "name": "path_16",
      "src": "/assets/map/path16-bfa837ae63.svg",
      "boxStyle": {
        "top": "22.94%",
        "right": "76.25%",
        "bottom": "67.06%",
        "left": "8.75%"
      },
      "innerStyle": {
        "top": "-2.2%",
        "right": "-1.56%",
        "bottom": "-2.2%",
        "left": "-1.56%"
      }
    },
    {
      "name": "path_17",
      "src": "/assets/map/path17-3fa01abe93.svg",
      "boxStyle": {
        "top": "41.47%",
        "right": "58.44%",
        "bottom": "54.12%",
        "left": "22.5%"
      },
      "innerStyle": {
        "top": "-4.99%",
        "right": "-1.23%",
        "bottom": "-4.99%",
        "left": "-1.23%"
      }
    },
    {
      "name": "path_18",
      "src": "/assets/map/path18-3d0c6efe35.svg",
      "boxStyle": {
        "top": "53.24%",
        "right": "98.12%",
        "bottom": "45%",
        "left": "0"
      },
      "innerStyle": {
        "top": "-12.48%",
        "right": "-12.48%",
        "bottom": "-12.48%",
        "left": "-12.48%"
      }
    },
    {
      "name": "path_19",
      "src": "/assets/map/path19-8a9a3f3855.svg",
      "boxStyle": {
        "top": "35.88%",
        "right": "29.37%",
        "bottom": "58.24%",
        "left": "67.19%"
      },
      "innerStyle": {
        "top": "-3.75%",
        "right": "-6.81%",
        "bottom": "-3.75%",
        "left": "-6.81%"
      }
    },
    {
      "name": "path_20",
      "src": "/assets/map/path20-75f18e2f61.svg",
      "boxStyle": {
        "top": "56.18%",
        "right": "33.12%",
        "bottom": "37.06%",
        "left": "64.38%"
      },
      "innerStyle": {
        "top": "-3.26%",
        "right": "-9.36%",
        "bottom": "-3.26%",
        "left": "-9.36%"
      }
    },
    {
      "name": "path_21",
      "src": "/assets/map/path21-b503ef5582.svg",
      "boxStyle": {
        "top": "44.12%",
        "right": "2.19%",
        "bottom": "43.24%",
        "left": "91.25%"
      },
      "innerStyle": {
        "top": "-1.74%",
        "right": "-3.57%",
        "bottom": "-1.74%",
        "left": "-3.57%"
      }
    },
    {
      "name": "path_22",
      "src": "/assets/map/path22-37e83952a3.svg",
      "boxStyle": {
        "top": "59.71%",
        "right": "18.91%",
        "bottom": "39.12%",
        "left": "79.69%"
      },
      "innerStyle": {
        "top": "-18.72%",
        "right": "-16.64%",
        "bottom": "-18.72%",
        "left": "-16.64%"
      }
    },
    {
      "name": "path_23",
      "src": "/assets/map/path23-51ae76e9f8.svg",
      "boxStyle": {
        "top": "65.59%",
        "right": "4.06%",
        "bottom": "22.06%",
        "left": "85.63%"
      },
      "innerStyle": {
        "top": "-1.78%",
        "right": "-2.27%",
        "bottom": "-1.78%",
        "left": "-2.27%"
      }
    }
  ]
};

export const mapObjects: MapObjectLayer[] = [
  {
    "id": "object-cabin_50_1",
    "boxStyle": {
      "top": "5.44%",
      "right": "76.36%",
      "bottom": "81.25%",
      "left": "13.07%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow-f70bc81eba.svg",
        "boxStyle": {
          "left": "3.2253%",
          "top": "50.2718%",
          "width": "96.7575%",
          "height": "49.7194%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left-a66efe00f3.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "63.5303%",
          "width": "45.1535%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right-be8b952f19.svg",
        "boxStyle": {
          "left": "45.1535%",
          "top": "63.5303%",
          "width": "45.1535%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top-d1968a87e0.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "40.3279%",
          "width": "90.3070%",
          "height": "46.4047%"
        },
        "innerStyle": {
          "top": "-1.07%",
          "right": "-0.54%",
          "bottom": "-1.07%",
          "left": "-0.54%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow-29fd3f1691.svg",
        "boxStyle": {
          "left": "4.3003%",
          "top": "58.3374%",
          "width": "50.5289%",
          "height": "25.9646%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left-20a8ee5bbb.svg",
        "boxStyle": {
          "left": "10.7508%",
          "top": "35.9084%",
          "width": "45.1535%",
          "height": "45.2999%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right-7fc63258eb.svg",
        "boxStyle": {
          "left": "55.9044%",
          "top": "41.4328%",
          "width": "34.4027%",
          "height": "39.7755%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "56.9794%",
          "top": "55.6857%",
          "width": "32.2525%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "56.9794%",
          "top": "48.1725%",
          "width": "32.2525%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade-527fecf83c.svg",
        "boxStyle": {
          "left": "16.9648%",
          "top": "41.9742%",
          "width": "32.5105%",
          "height": "34.3837%"
        },
        "innerStyle": {
          "top": "-1.85%",
          "right": "-1.9%",
          "bottom": "-1.85%",
          "left": "-1.9%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion-5d917294ec.svg",
        "boxStyle": {
          "left": "33.1663%",
          "top": "50.3491%",
          "width": "0.0000%",
          "height": "17.6780%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection-1fc79307c1.svg",
        "boxStyle": {
          "left": "17.9862%",
          "top": "55.2548%",
          "width": "30.3604%",
          "height": "20.0203%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window-87781eae60.svg",
        "boxStyle": {
          "left": "60.8282%",
          "top": "47.7858%",
          "width": "22.7058%",
          "height": "27.1357%"
        },
        "innerStyle": {
          "top": "-2.04%",
          "right": "-2.37%",
          "bottom": "-2.04%",
          "left": "-2.37%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left-7fa56d4fe2.svg",
        "boxStyle": {
          "left": "0.3225%",
          "top": "34.9693%",
          "width": "50.5289%",
          "height": "29.5002%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right-aabd2c63eb.svg",
        "boxStyle": {
          "left": "50.8515%",
          "top": "37.8972%",
          "width": "44.8310%",
          "height": "26.5722%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top-c25b66071b.svg",
        "boxStyle": {
          "left": "0.3225%",
          "top": "11.9326%",
          "width": "95.3599%",
          "height": "49.0012%"
        },
        "innerStyle": {
          "top": "-1.01%",
          "right": "-0.51%",
          "bottom": "-1.01%",
          "left": "-0.51%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_50_1",
      "boxLeftPct": "32.2525%",
      "boxTopPct": "-1.1049%",
      "canvasCenterLeftPct": 18.41,
      "canvasCenterTopPct": 7.79
    }
  },
  {
    "id": "object-cabin_90_flagship",
    "boxStyle": {
      "top": "5.44%",
      "right": "63.64%",
      "bottom": "76.18%",
      "left": "23.18%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow1-446c7364b6.svg",
        "boxStyle": {
          "left": "2.5866%",
          "top": "54.8070%",
          "width": "97.4272%",
          "height": "45.2058%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left1-45f3533b6c.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "68.8088%",
          "width": "46.5581%",
          "height": "24.8032%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right1-a74c4535ac.svg",
        "boxStyle": {
          "left": "46.5581%",
          "top": "69.2089%",
          "width": "45.6960%",
          "height": "24.4031%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top1-f03bab2818.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "47.6061%",
          "width": "92.2541%",
          "height": "42.8055%"
        },
        "innerStyle": {
          "top": "-0.84%",
          "right": "-0.42%",
          "bottom": "-0.84%",
          "left": "-0.42%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow1-430e01de4a.svg",
        "boxStyle": {
          "left": "6.0353%",
          "top": "63.8482%",
          "width": "50.8691%",
          "height": "23.6030%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left1-23f7f92f64.svg",
        "boxStyle": {
          "left": "11.2084%",
          "top": "47.6061%",
          "width": "46.5581%",
          "height": "37.6048%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right1-3fe2ccea41.svg",
        "boxStyle": {
          "left": "57.7666%",
          "top": "53.2068%",
          "width": "34.4875%",
          "height": "32.0041%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam1-8af752fe68.svg",
        "boxStyle": {
          "left": "58.6288%",
          "top": "63.5281%",
          "width": "32.7631%",
          "height": "15.2019%"
        },
        "innerStyle": {
          "top": "-1.65%",
          "right": "-0.41%",
          "bottom": "-1.65%",
          "left": "-0.41%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam1-8af752fe68.svg",
        "boxStyle": {
          "left": "58.6288%",
          "top": "58.0874%",
          "width": "32.7631%",
          "height": "15.2019%"
        },
        "innerStyle": {
          "top": "-1.65%",
          "right": "-0.41%",
          "bottom": "-1.65%",
          "left": "-0.41%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade1-b911ffbc31.svg",
        "boxStyle": {
          "left": "17.6404%",
          "top": "52.6707%",
          "width": "33.5219%",
          "height": "28.3556%"
        },
        "innerStyle": {
          "top": "-1.62%",
          "right": "-1.48%",
          "bottom": "-1.62%",
          "left": "-1.48%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion-5d917294ec.svg",
        "boxStyle": {
          "left": "34.3582%",
          "top": "60.4637%",
          "width": "0.0000%",
          "height": "12.8016%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection1-62a333933a.svg",
        "boxStyle": {
          "left": "18.4594%",
          "top": "62.2880%",
          "width": "31.7975%",
          "height": "17.9543%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window1-690813af51.svg",
        "boxStyle": {
          "left": "62.6811%",
          "top": "58.4475%",
          "width": "22.7618%",
          "height": "21.7628%"
        },
        "innerStyle": {
          "top": "-1.84%",
          "right": "-1.89%",
          "bottom": "-1.84%",
          "left": "-1.89%"
        }
      },
      {
        "name": "floor_2_slab_and_terrace-left",
        "src": "/assets/map/floor2-slab-and-terrace-left-d779e4c390.svg",
        "boxStyle": {
          "left": "3.8798%",
          "top": "46.8460%",
          "width": "50.0069%",
          "height": "25.7633%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "floor_2_slab_and_terrace-right",
        "src": "/assets/map/floor2-slab-and-terrace-right-fe640a736c.svg",
        "boxStyle": {
          "left": "53.8867%",
          "top": "50.6465%",
          "width": "41.8161%",
          "height": "21.9628%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "floor_2_slab_and_terrace-top",
        "src": "/assets/map/floor2-slab-and-terrace-top-6c89feb4ab.svg",
        "boxStyle": {
          "left": "3.8798%",
          "top": "27.4435%",
          "width": "91.8230%",
          "height": "42.6055%"
        },
        "innerStyle": {
          "top": "-0.85%",
          "right": "-0.42%",
          "bottom": "-0.85%",
          "left": "-0.42%"
        }
      },
      {
        "name": "body_floor_2-left",
        "src": "/assets/map/body-floor2-left-af6db3d6fe.svg",
        "boxStyle": {
          "left": "20.4683%",
          "top": "31.9001%",
          "width": "36.3154%",
          "height": "30.4519%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_2-right",
        "src": "/assets/map/body-floor2-right-aca6e80fff.svg",
        "boxStyle": {
          "left": "56.7837%",
          "top": "36.5887%",
          "width": "26.2105%",
          "height": "25.7633%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "glazing_floor_2-facade",
        "src": "/assets/map/glazing-floor2-facade-378b48c8de.svg",
        "boxStyle": {
          "left": "22.9687%",
          "top": "34.7404%",
          "width": "31.5733%",
          "height": "25.4513%"
        },
        "innerStyle": {
          "top": "-1.73%",
          "right": "-1.5%",
          "bottom": "-1.73%",
          "left": "-1.5%"
        }
      },
      {
        "name": "glazing_floor_2-side",
        "src": "/assets/map/glazing-floor2-side-347a0ae8fc.svg",
        "boxStyle": {
          "left": "58.5943%",
          "top": "39.8291%",
          "width": "21.0374%",
          "height": "20.1626%"
        },
        "innerStyle": {
          "top": "-1.98%",
          "right": "-2.05%",
          "bottom": "-1.98%",
          "left": "-2.05%"
        }
      },
      {
        "name": "flat_roof_floor_2-left",
        "src": "/assets/map/flat-roof-floor2-left-49b9f774be.svg",
        "boxStyle": {
          "left": "12.7086%",
          "top": "30.5399%",
          "width": "41.4885%",
          "height": "21.8108%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof_floor_2-right",
        "src": "/assets/map/flat-roof-floor2-right-a01f11a498.svg",
        "boxStyle": {
          "left": "54.1971%",
          "top": "34.0284%",
          "width": "33.9702%",
          "height": "18.3223%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof_floor_2-top",
        "src": "/assets/map/flat-roof-floor2-top-16c65d9bd4.svg",
        "boxStyle": {
          "left": "12.7086%",
          "top": "14.7779%",
          "width": "75.4587%",
          "height": "35.0125%"
        },
        "innerStyle": {
          "top": "-1.03%",
          "right": "-0.51%",
          "bottom": "-1.03%",
          "left": "-0.51%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_90_flagship",
      "boxLeftPct": "37.0741%",
      "boxTopPct": "-0.8001%",
      "canvasCenterLeftPct": 30.0,
      "canvasCenterTopPct": 7.79
    }
  },
  {
    "id": "object-parking_near_cabin_90",
    "boxStyle": {
      "top": "21.18%",
      "right": "50.45%",
      "bottom": "72.35%",
      "left": "39.55%"
    },
    "sprites": [
      {
        "name": "parking_surface",
        "src": "/assets/map/parking-surface-1bd9ffcdf7.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "0.0000%",
          "width": "100.0000%",
          "height": "100.0091%"
        },
        "innerStyle": {
          "top": "-1.42%",
          "right": "-0.71%",
          "bottom": "-1.42%",
          "left": "-0.71%"
        }
      },
      {
        "name": "marking_01",
        "src": "/assets/map/marking01-cf1328c6aa.svg",
        "boxStyle": {
          "left": "35.0341%",
          "top": "24.2522%",
          "width": "21.0227%",
          "height": "21.0246%"
        },
        "innerStyle": {
          "top": "-5.32%",
          "right": "-1.33%",
          "bottom": "-5.32%",
          "left": "-1.33%"
        }
      },
      {
        "name": "marking_02",
        "src": "/assets/map/marking01-cf1328c6aa.svg",
        "boxStyle": {
          "left": "54.7386%",
          "top": "43.9358%",
          "width": "21.0227%",
          "height": "21.0246%"
        },
        "innerStyle": {
          "top": "-5.32%",
          "right": "-1.33%",
          "bottom": "-5.32%",
          "left": "-1.33%"
        }
      }
    ],
    "marker": {
      "name": "marker-parking_near_cabin_90",
      "boxLeftPct": "30.6818%",
      "boxTopPct": "7.9553%",
      "canvasCenterLeftPct": 44.55,
      "canvasCenterTopPct": 24.19
    }
  },
  {
    "id": "object-cabin_50_2",
    "boxStyle": {
      "top": "21.91%",
      "right": "79.55%",
      "bottom": "64.78%",
      "left": "9.89%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow-f70bc81eba.svg",
        "boxStyle": {
          "left": "3.2283%",
          "top": "50.2718%",
          "width": "96.8492%",
          "height": "49.7194%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left-a66efe00f3.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "63.5303%",
          "width": "45.1963%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right-be8b952f19.svg",
        "boxStyle": {
          "left": "45.1963%",
          "top": "63.5303%",
          "width": "45.1963%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top-d1968a87e0.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "40.3279%",
          "width": "90.3926%",
          "height": "46.4047%"
        },
        "innerStyle": {
          "top": "-1.07%",
          "right": "-0.54%",
          "bottom": "-1.07%",
          "left": "-0.54%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow-29fd3f1691.svg",
        "boxStyle": {
          "left": "4.3044%",
          "top": "58.3374%",
          "width": "50.5768%",
          "height": "25.9646%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left-20a8ee5bbb.svg",
        "boxStyle": {
          "left": "10.7610%",
          "top": "35.9084%",
          "width": "45.1963%",
          "height": "45.2999%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right-7fc63258eb.svg",
        "boxStyle": {
          "left": "55.9573%",
          "top": "41.4328%",
          "width": "34.4353%",
          "height": "39.7755%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "57.0334%",
          "top": "55.6857%",
          "width": "32.2831%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "57.0334%",
          "top": "48.1725%",
          "width": "32.2831%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade-527fecf83c.svg",
        "boxStyle": {
          "left": "16.9809%",
          "top": "41.9742%",
          "width": "32.5413%",
          "height": "34.3837%"
        },
        "innerStyle": {
          "top": "-1.85%",
          "right": "-1.9%",
          "bottom": "-1.85%",
          "left": "-1.9%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion-5d917294ec.svg",
        "boxStyle": {
          "left": "33.1977%",
          "top": "50.3491%",
          "width": "0.0000%",
          "height": "17.6780%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection-1fc79307c1.svg",
        "boxStyle": {
          "left": "18.0032%",
          "top": "55.2548%",
          "width": "30.3891%",
          "height": "20.0203%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window-87781eae60.svg",
        "boxStyle": {
          "left": "60.8858%",
          "top": "47.7858%",
          "width": "22.7273%",
          "height": "27.1357%"
        },
        "innerStyle": {
          "top": "-2.04%",
          "right": "-2.37%",
          "bottom": "-2.04%",
          "left": "-2.37%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left-7fa56d4fe2.svg",
        "boxStyle": {
          "left": "0.3228%",
          "top": "34.9693%",
          "width": "50.5768%",
          "height": "29.5002%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right-aabd2c63eb.svg",
        "boxStyle": {
          "left": "50.8996%",
          "top": "37.8972%",
          "width": "44.8735%",
          "height": "26.5722%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top-c25b66071b.svg",
        "boxStyle": {
          "left": "0.3228%",
          "top": "11.9326%",
          "width": "95.4502%",
          "height": "49.0012%"
        },
        "innerStyle": {
          "top": "-1.01%",
          "right": "-0.51%",
          "bottom": "-1.01%",
          "left": "-0.51%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_50_2",
      "boxLeftPct": "32.2831%",
      "boxTopPct": "-1.1049%",
      "canvasCenterLeftPct": 15.23,
      "canvasCenterTopPct": 24.26
    }
  },
  {
    "id": "object-cabin_65",
    "boxStyle": {
      "top": "23.97%",
      "right": "33.24%",
      "bottom": "61.58%",
      "left": "54.72%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow2-a0b8576e81.svg",
        "boxStyle": {
          "left": "2.8315%",
          "top": "47.5779%",
          "width": "97.2138%",
          "height": "52.4120%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left2-54006c8765.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "62.8435%",
          "width": "46.2474%",
          "height": "29.0047%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right2-0d0346bf3a.svg",
        "boxStyle": {
          "left": "46.2474%",
          "top": "63.3523%",
          "width": "45.3035%",
          "height": "28.4958%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top2-d13c640c21.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "38.4185%",
          "width": "91.5509%",
          "height": "49.3588%"
        },
        "innerStyle": {
          "top": "-0.93%",
          "right": "-0.46%",
          "bottom": "-0.93%",
          "left": "-0.46%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow2-640a8d023b.svg",
        "boxStyle": {
          "left": "5.6629%",
          "top": "57.0425%",
          "width": "50.9665%",
          "height": "27.4781%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left2-6380c7fa7d.svg",
        "boxStyle": {
          "left": "11.3259%",
          "top": "34.3476%",
          "width": "46.2474%",
          "height": "47.3234%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right2-dfeda65023.svg",
        "boxStyle": {
          "left": "57.5732%",
          "top": "40.9628%",
          "width": "33.9777%",
          "height": "40.7083%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam2-6253cb40be.svg",
        "boxStyle": {
          "left": "58.5171%",
          "top": "55.3531%",
          "width": "32.0900%",
          "height": "17.3010%"
        },
        "innerStyle": {
          "top": "-1.84%",
          "right": "-0.46%",
          "bottom": "-1.84%",
          "left": "-0.46%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam2-6253cb40be.svg",
        "boxStyle": {
          "left": "58.5171%",
          "top": "47.7407%",
          "width": "32.0900%",
          "height": "17.3010%"
        },
        "innerStyle": {
          "top": "-1.84%",
          "right": "-0.46%",
          "bottom": "-1.84%",
          "left": "-0.46%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade2-45a0794a4a.svg",
        "boxStyle": {
          "left": "17.7061%",
          "top": "40.4335%",
          "width": "33.2981%",
          "height": "36.2711%"
        },
        "innerStyle": {
          "top": "-1.61%",
          "right": "-1.63%",
          "bottom": "-1.61%",
          "left": "-1.63%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion1-2debd9d632.svg",
        "boxStyle": {
          "left": "34.3080%",
          "top": "49.4301%",
          "width": "0.0000%",
          "height": "18.3187%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection2-404a170194.svg",
        "boxStyle": {
          "left": "18.6028%",
          "top": "54.7120%",
          "width": "31.4105%",
          "height": "21.0055%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window2-ea98ee6b7f.svg",
        "boxStyle": {
          "left": "62.4245%",
          "top": "47.2217%",
          "width": "22.4252%",
          "height": "28.3737%"
        },
        "innerStyle": {
          "top": "-1.79%",
          "right": "-2.1%",
          "bottom": "-1.79%",
          "left": "-2.1%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left1-adee24690f.svg",
        "boxStyle": {
          "left": "0.9438%",
          "top": "34.1441%",
          "width": "50.9665%",
          "height": "30.7348%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right1-30020a2474.svg",
        "boxStyle": {
          "left": "51.9103%",
          "top": "37.7061%",
          "width": "44.3597%",
          "height": "27.1728%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top1-419eb4863a.svg",
        "boxStyle": {
          "left": "0.9438%",
          "top": "10.2280%",
          "width": "95.3262%",
          "height": "51.3943%"
        },
        "innerStyle": {
          "top": "-0.89%",
          "right": "-0.45%",
          "bottom": "-0.89%",
          "left": "-0.45%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_65",
      "boxLeftPct": "35.3934%",
      "boxTopPct": "-1.0177%",
      "canvasCenterLeftPct": 60.91,
      "canvasCenterTopPct": 26.32
    }
  },
  {
    "id": "object-cabin_30_1",
    "boxStyle": {
      "top": "33.09%",
      "right": "19.83%",
      "bottom": "54.67%",
      "left": "71.73%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow3-e6e0b855e4.svg",
        "boxStyle": {
          "left": "4.3893%",
          "top": "57.3698%",
          "width": "95.5946%",
          "height": "42.6519%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left3-70ddbc4e21.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "66.3807%",
          "width": "43.0849%",
          "height": "24.0292%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right3-5faf242b8a.svg",
        "boxStyle": {
          "left": "43.4349%",
          "top": "65.7800%",
          "width": "44.4313%",
          "height": "24.6300%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top3-628c2ecfed.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "46.5566%",
          "width": "87.5162%",
          "height": "39.0475%"
        },
        "innerStyle": {
          "top": "-1.38%",
          "right": "-0.69%",
          "bottom": "-1.38%",
          "left": "-0.69%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow3-18fc60ed32.svg",
        "boxStyle": {
          "left": "3.0429%",
          "top": "61.9353%",
          "width": "49.8169%",
          "height": "22.2270%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left3-5f61d02c05.svg",
        "boxStyle": {
          "left": "11.1213%",
          "top": "39.9486%",
          "width": "43.0849%",
          "height": "40.8497%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right3-fb45d705f2.svg",
        "boxStyle": {
          "left": "54.2062%",
          "top": "44.1537%",
          "width": "33.6601%",
          "height": "36.6446%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "58.1627%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "50.8098%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade3-f01d372be5.svg",
        "boxStyle": {
          "left": "17.0185%",
          "top": "45.7036%",
          "width": "31.0211%",
          "height": "30.6613%"
        },
        "innerStyle": {
          "top": "-2.25%",
          "right": "-2.5%",
          "bottom": "-2.25%",
          "left": "-2.5%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion2-123d9043f8.svg",
        "boxStyle": {
          "left": "32.4618%",
          "top": "52.6600%",
          "width": "0.0000%",
          "height": "16.8205%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection3-42528af504.svg",
        "boxStyle": {
          "left": "18.2976%",
          "top": "57.7542%",
          "width": "28.3283%",
          "height": "17.4452%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window3-60f979df58.svg",
        "boxStyle": {
          "left": "59.0532%",
          "top": "50.2211%",
          "width": "22.2156%",
          "height": "24.3296%"
        },
        "innerStyle": {
          "top": "-2.47%",
          "right": "-3.03%",
          "bottom": "-2.47%",
          "left": "-3.03%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left2-c9c70d2b12.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "38.0623%",
          "width": "49.8169%",
          "height": "26.0717%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right2-d8e3efadff.svg",
        "boxStyle": {
          "left": "49.8169%",
          "top": "40.3090%",
          "width": "44.7813%",
          "height": "23.8250%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top2-96b3d06ce1.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "18.0820%",
          "width": "94.5982%",
          "height": "42.2073%"
        },
        "innerStyle": {
          "top": "-1.28%",
          "right": "-0.64%",
          "bottom": "-1.28%",
          "left": "-0.64%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_30_1",
      "boxLeftPct": "26.6588%",
      "boxTopPct": "-1.2015%",
      "canvasCenterLeftPct": 75.91,
      "canvasCenterTopPct": 35.44
    }
  },
  {
    "id": "object-cabin_50_3",
    "boxStyle": {
      "top": "34.56%",
      "right": "69.55%",
      "bottom": "52.13%",
      "left": "19.89%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow-f70bc81eba.svg",
        "boxStyle": {
          "left": "3.2283%",
          "top": "50.2718%",
          "width": "96.8492%",
          "height": "49.7194%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left-a66efe00f3.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "63.5303%",
          "width": "45.1963%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right-be8b952f19.svg",
        "boxStyle": {
          "left": "45.1963%",
          "top": "63.5303%",
          "width": "45.1963%",
          "height": "27.6219%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top-d1968a87e0.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "40.3279%",
          "width": "90.3926%",
          "height": "46.4047%"
        },
        "innerStyle": {
          "top": "-1.07%",
          "right": "-0.54%",
          "bottom": "-1.07%",
          "left": "-0.54%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow-29fd3f1691.svg",
        "boxStyle": {
          "left": "4.3044%",
          "top": "58.3374%",
          "width": "50.5768%",
          "height": "25.9646%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left-20a8ee5bbb.svg",
        "boxStyle": {
          "left": "10.7610%",
          "top": "35.9084%",
          "width": "45.1963%",
          "height": "45.2999%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right-7fc63258eb.svg",
        "boxStyle": {
          "left": "55.9573%",
          "top": "41.4328%",
          "width": "34.4353%",
          "height": "39.7755%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "57.0334%",
          "top": "55.6857%",
          "width": "32.2831%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam-a913e0a771.svg",
        "boxStyle": {
          "left": "57.0334%",
          "top": "48.1725%",
          "width": "32.2831%",
          "height": "16.5731%"
        },
        "innerStyle": {
          "top": "-2.09%",
          "right": "-0.52%",
          "bottom": "-2.09%",
          "left": "-0.52%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade-527fecf83c.svg",
        "boxStyle": {
          "left": "16.9809%",
          "top": "41.9742%",
          "width": "32.5413%",
          "height": "34.3837%"
        },
        "innerStyle": {
          "top": "-1.85%",
          "right": "-1.9%",
          "bottom": "-1.85%",
          "left": "-1.9%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion-5d917294ec.svg",
        "boxStyle": {
          "left": "33.1977%",
          "top": "50.3602%",
          "width": "0.0000%",
          "height": "17.6780%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection-1fc79307c1.svg",
        "boxStyle": {
          "left": "18.0032%",
          "top": "55.2658%",
          "width": "30.3891%",
          "height": "20.0203%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window-87781eae60.svg",
        "boxStyle": {
          "left": "60.8858%",
          "top": "47.7858%",
          "width": "22.7273%",
          "height": "27.1357%"
        },
        "innerStyle": {
          "top": "-2.04%",
          "right": "-2.37%",
          "bottom": "-2.04%",
          "left": "-2.37%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left-7fa56d4fe2.svg",
        "boxStyle": {
          "left": "0.3228%",
          "top": "34.9693%",
          "width": "50.5768%",
          "height": "29.5002%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right-aabd2c63eb.svg",
        "boxStyle": {
          "left": "50.8996%",
          "top": "37.8972%",
          "width": "44.8735%",
          "height": "26.5722%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top-c25b66071b.svg",
        "boxStyle": {
          "left": "0.3228%",
          "top": "11.9326%",
          "width": "95.4502%",
          "height": "49.0012%"
        },
        "innerStyle": {
          "top": "-1.01%",
          "right": "-0.51%",
          "bottom": "-1.01%",
          "left": "-0.51%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_50_3",
      "boxLeftPct": "32.2831%",
      "boxTopPct": "-1.1049%",
      "canvasCenterLeftPct": 25.23,
      "canvasCenterTopPct": 36.91
    }
  },
  {
    "id": "object-staff",
    "boxStyle": {
      "top": "42.21%",
      "right": "86.76%",
      "bottom": "45.92%",
      "left": "4.83%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow4-2eb258a44f.svg",
        "boxStyle": {
          "left": "4.0536%",
          "top": "56.0608%",
          "width": "95.9356%",
          "height": "43.9814%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left4-1c0da2436c.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "64.1137%",
          "width": "45.9410%",
          "height": "26.0171%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right4-643c59b80c.svg",
        "boxStyle": {
          "left": "45.9410%",
          "top": "65.9721%",
          "width": "41.8874%",
          "height": "24.1588%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top4-ea357278d0.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "44.9106%",
          "width": "87.8283%",
          "height": "40.2646%"
        },
        "innerStyle": {
          "top": "-1.38%",
          "right": "-0.69%",
          "bottom": "-1.38%",
          "left": "-0.69%"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left4-417793d515.svg",
        "boxStyle": {
          "left": "8.1072%",
          "top": "39.3354%",
          "width": "45.9410%",
          "height": "42.1230%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right4-ad9c74045c.svg",
        "boxStyle": {
          "left": "54.0482%",
          "top": "44.9106%",
          "width": "33.7801%",
          "height": "36.5479%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade4-fbc7a8183f.svg",
        "boxStyle": {
          "left": "14.4038%",
          "top": "45.4433%",
          "width": "33.0775%",
          "height": "31.2701%"
        },
        "innerStyle": {
          "top": "-2.28%",
          "right": "-2.35%",
          "bottom": "-2.28%",
          "left": "-2.35%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion3-ed8a2c77f0.svg",
        "boxStyle": {
          "left": "30.8750%",
          "top": "53.0626%",
          "width": "0.0000%",
          "height": "16.1059%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left3-e7c580fd55.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "35.9904%",
          "width": "52.6970%",
          "height": "28.1233%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right3-ca41d91e9d.svg",
        "boxStyle": {
          "left": "52.6970%",
          "top": "40.9460%",
          "width": "41.8874%",
          "height": "23.1676%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top3-7d28fd308e.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "16.7873%",
          "width": "94.5844%",
          "height": "43.3619%"
        },
        "innerStyle": {
          "top": "-1.29%",
          "right": "-0.64%",
          "bottom": "-1.29%",
          "left": "-0.64%"
        }
      }
    ],
    "marker": {
      "name": "marker-staff",
      "boxLeftPct": "24.9973%",
      "boxTopPct": "-1.8584%",
      "canvasCenterLeftPct": 8.86,
      "canvasCenterTopPct": 44.49
    }
  },
  {
    "id": "object-banya",
    "boxStyle": {
      "top": "43.38%",
      "right": "38.47%",
      "bottom": "43.27%",
      "left": "51.65%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow5-2161851d00.svg",
        "boxStyle": {
          "left": "3.4505%",
          "top": "53.7013%",
          "width": "96.6139%",
          "height": "46.2657%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left5-795ce7eccd.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "65.8185%",
          "width": "43.7063%",
          "height": "25.3360%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right5-5b7a56d5f2.svg",
        "boxStyle": {
          "left": "43.7063%",
          "top": "64.7169%",
          "width": "46.0066%",
          "height": "26.4375%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top5-cde3f3e94e.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "43.7872%",
          "width": "89.7129%",
          "height": "42.9610%"
        },
        "innerStyle": {
          "top": "-1.15%",
          "right": "-0.58%",
          "bottom": "-1.15%",
          "left": "-0.58%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow4-4403e81ac1.svg",
        "boxStyle": {
          "left": "3.4505%",
          "top": "61.1919%",
          "width": "49.4571%",
          "height": "23.6836%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left5-8a1df9f973.svg",
        "boxStyle": {
          "left": "10.3515%",
          "top": "38.8301%",
          "width": "43.7063%",
          "height": "42.9610%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right5-69792afa85.svg",
        "boxStyle": {
          "left": "54.0578%",
          "top": "42.6856%",
          "width": "35.6551%",
          "height": "39.1055%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam4-3923ab06b3.svg",
        "boxStyle": {
          "left": "55.2079%",
          "top": "56.8958%",
          "width": "33.3548%",
          "height": "15.9727%"
        },
        "innerStyle": {
          "top": "-2.16%",
          "right": "-0.54%",
          "bottom": "-2.16%",
          "left": "-0.54%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam4-3923ab06b3.svg",
        "boxStyle": {
          "left": "55.2079%",
          "top": "49.4052%",
          "width": "33.3548%",
          "height": "15.9727%"
        },
        "innerStyle": {
          "top": "-2.16%",
          "right": "-0.54%",
          "bottom": "-2.16%",
          "left": "-0.54%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade5-0243037c54.svg",
        "boxStyle": {
          "left": "16.3554%",
          "top": "44.5693%",
          "width": "31.4685%",
          "height": "32.6944%"
        },
        "innerStyle": {
          "top": "-1.94%",
          "right": "-2.1%",
          "bottom": "-1.94%",
          "left": "-2.1%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion-5d917294ec.svg",
        "boxStyle": {
          "left": "32.0321%",
          "top": "52.1370%",
          "width": "0.0000%",
          "height": "17.6250%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection4-0716d1fec7.svg",
        "boxStyle": {
          "left": "17.4480%",
          "top": "57.8101%",
          "width": "29.1682%",
          "height": "18.3741%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window4-2f95565503.svg",
        "boxStyle": {
          "left": "59.1645%",
          "top": "48.9095%",
          "width": "23.5324%",
          "height": "26.6909%"
        },
        "innerStyle": {
          "top": "-2.06%",
          "right": "-2.44%",
          "bottom": "-2.06%",
          "left": "-2.44%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left4-2cb9de784e.svg",
        "boxStyle": {
          "left": "0.0230%",
          "top": "37.4972%",
          "width": "49.4571%",
          "height": "27.2086%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right4-2052c02ee5.svg",
        "boxStyle": {
          "left": "49.4801%",
          "top": "39.1606%",
          "width": "45.9836%",
          "height": "25.5453%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top4-49a8f1122f.svg",
        "boxStyle": {
          "left": "0.0230%",
          "top": "15.4770%",
          "width": "95.4407%",
          "height": "45.7039%"
        },
        "innerStyle": {
          "top": "-1.08%",
          "right": "-0.54%",
          "bottom": "-1.08%",
          "left": "-0.54%"
        }
      },
      {
        "name": "banya_chimney-left",
        "src": "/assets/map/banya-chimney-left-517a8b1649.svg",
        "boxStyle": {
          "left": "40.2558%",
          "top": "17.6801%",
          "width": "5.7508%",
          "height": "12.6680%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "banya_chimney-right",
        "src": "/assets/map/banya-chimney-right-59cf67c28d.svg",
        "boxStyle": {
          "left": "46.0066%",
          "top": "17.6801%",
          "width": "5.7508%",
          "height": "12.6680%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "banya_chimney-top",
        "src": "/assets/map/banya-chimney-top-27f878f78c.svg",
        "boxStyle": {
          "left": "40.2558%",
          "top": "14.9262%",
          "width": "11.5017%",
          "height": "5.5078%"
        },
        "innerStyle": {
          "top": "-9%",
          "right": "-4.5%",
          "bottom": "-9%",
          "left": "-4.5%"
        }
      }
    ],
    "marker": {
      "name": "marker-banya",
      "boxLeftPct": "30.4794%",
      "boxTopPct": "0.0000%",
      "canvasCenterLeftPct": 56.59,
      "canvasCenterTopPct": 45.88
    }
  },
  {
    "id": "object-pool",
    "boxStyle": {
      "top": "48.09%",
      "right": "47.05%",
      "bottom": "39.85%",
      "left": "38.86%"
    },
    "sprites": [
      {
        "name": "terrace_shadow",
        "src": "/assets/map/terrace-shadow-cdd4e6b3dc.svg",
        "boxStyle": {
          "left": "3.2260%",
          "top": "26.8267%",
          "width": "96.7804%",
          "height": "73.1636%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace_decking-left",
        "src": "/assets/map/terrace-decking-left-fa1cee8751.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "45.1175%",
          "width": "58.0683%",
          "height": "48.7757%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace_decking-right",
        "src": "/assets/map/terrace-decking-right-cf18b85159.svg",
        "boxStyle": {
          "left": "58.0683%",
          "top": "59.7503%",
          "width": "38.7122%",
          "height": "34.1430%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace_decking-top",
        "src": "/assets/map/terrace-decking-top-d9a06bf1a7.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "15.8521%",
          "width": "96.7804%",
          "height": "73.1636%"
        },
        "innerStyle": {
          "top": "-0.75%",
          "right": "-0.37%",
          "bottom": "-0.75%",
          "left": "-0.37%"
        }
      },
      {
        "name": "pool_rim",
        "src": "/assets/map/pool-rim-bac220b385.svg",
        "boxStyle": {
          "left": "16.9366%",
          "top": "31.8262%",
          "width": "61.2943%",
          "height": "46.3369%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "pool_basin-water",
        "src": "/assets/map/pool-basin-water-83be8194aa.svg",
        "boxStyle": {
          "left": "20.9691%",
          "top": "34.8746%",
          "width": "53.2292%",
          "height": "40.2400%"
        },
        "innerStyle": {
          "top": "-1.21%",
          "right": "-0.61%",
          "bottom": "-1.21%",
          "left": "-0.61%"
        }
      },
      {
        "name": "water-highlight",
        "src": "/assets/map/water-highlight-b9d0155868.svg",
        "boxStyle": {
          "left": "32.2601%",
          "top": "36.5818%",
          "width": "39.5187%",
          "height": "29.8751%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-left",
        "src": "/assets/map/lounger-left-13a14f5ea7.svg",
        "boxStyle": {
          "left": "47.5837%",
          "top": "33.2894%",
          "width": "5.6455%",
          "height": "6.4628%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-right",
        "src": "/assets/map/lounger-right-b5e78460d6.svg",
        "boxStyle": {
          "left": "53.2292%",
          "top": "32.6797%",
          "width": "6.4520%",
          "height": "7.0725%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-top",
        "src": "/assets/map/lounger-top-a848f05d29.svg",
        "boxStyle": {
          "left": "47.5837%",
          "top": "28.4119%",
          "width": "12.0976%",
          "height": "9.1454%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-left",
        "src": "/assets/map/lounger-left-13a14f5ea7.svg",
        "boxStyle": {
          "left": "57.2618%",
          "top": "40.6058%",
          "width": "5.6455%",
          "height": "6.4628%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-right",
        "src": "/assets/map/lounger-right-b5e78460d6.svg",
        "boxStyle": {
          "left": "62.9073%",
          "top": "39.9961%",
          "width": "6.4520%",
          "height": "7.0725%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "lounger-top",
        "src": "/assets/map/lounger-top-a848f05d29.svg",
        "boxStyle": {
          "left": "57.2618%",
          "top": "35.7282%",
          "width": "12.0976%",
          "height": "9.1454%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      }
    ],
    "marker": {
      "name": "marker-pool",
      "boxLeftPct": "34.6797%",
      "boxTopPct": "0.0000%",
      "canvasCenterLeftPct": 45.68,
      "canvasCenterTopPct": 50.59
    }
  },
  {
    "id": "object-cabin_30_2",
    "boxStyle": {
      "top": "48.68%",
      "right": "28.24%",
      "bottom": "39.08%",
      "left": "63.32%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow3-e6e0b855e4.svg",
        "boxStyle": {
          "left": "4.3893%",
          "top": "57.3698%",
          "width": "95.5946%",
          "height": "42.6519%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left3-70ddbc4e21.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "66.3807%",
          "width": "43.0849%",
          "height": "24.0292%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right3-5faf242b8a.svg",
        "boxStyle": {
          "left": "43.4349%",
          "top": "65.7800%",
          "width": "44.4313%",
          "height": "24.6300%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top3-628c2ecfed.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "46.5566%",
          "width": "87.5162%",
          "height": "39.0475%"
        },
        "innerStyle": {
          "top": "-1.38%",
          "right": "-0.69%",
          "bottom": "-1.38%",
          "left": "-0.69%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow3-18fc60ed32.svg",
        "boxStyle": {
          "left": "3.0429%",
          "top": "61.9353%",
          "width": "49.8169%",
          "height": "22.2270%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left3-5f61d02c05.svg",
        "boxStyle": {
          "left": "11.1213%",
          "top": "39.9486%",
          "width": "43.0849%",
          "height": "40.8497%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right3-fb45d705f2.svg",
        "boxStyle": {
          "left": "54.2062%",
          "top": "44.1537%",
          "width": "33.6601%",
          "height": "36.6446%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "58.1627%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "50.8098%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade3-f01d372be5.svg",
        "boxStyle": {
          "left": "17.0185%",
          "top": "45.7036%",
          "width": "31.0211%",
          "height": "30.6613%"
        },
        "innerStyle": {
          "top": "-2.25%",
          "right": "-2.5%",
          "bottom": "-2.25%",
          "left": "-2.5%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion2-123d9043f8.svg",
        "boxStyle": {
          "left": "32.4618%",
          "top": "52.6600%",
          "width": "0.0000%",
          "height": "16.8205%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection3-42528af504.svg",
        "boxStyle": {
          "left": "18.2976%",
          "top": "57.7542%",
          "width": "28.3283%",
          "height": "17.4452%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window3-60f979df58.svg",
        "boxStyle": {
          "left": "59.0532%",
          "top": "50.2211%",
          "width": "22.2156%",
          "height": "24.3296%"
        },
        "innerStyle": {
          "top": "-2.47%",
          "right": "-3.03%",
          "bottom": "-2.47%",
          "left": "-3.03%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left2-c9c70d2b12.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "38.0623%",
          "width": "49.8169%",
          "height": "26.0717%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right2-d8e3efadff.svg",
        "boxStyle": {
          "left": "49.8169%",
          "top": "40.3090%",
          "width": "44.7813%",
          "height": "23.8250%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top2-96b3d06ce1.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "18.0820%",
          "width": "94.5982%",
          "height": "42.2073%"
        },
        "innerStyle": {
          "top": "-1.28%",
          "right": "-0.64%",
          "bottom": "-1.28%",
          "left": "-0.64%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_30_2",
      "boxLeftPct": "26.6588%",
      "boxTopPct": "-1.2015%",
      "canvasCenterLeftPct": 67.5,
      "canvasCenterTopPct": 51.03
    }
  },
  {
    "id": "object-parking_main",
    "boxStyle": {
      "top": "56.76%",
      "right": "10.91%",
      "bottom": "34.71%",
      "left": "75.91%"
    },
    "sprites": [
      {
        "name": "parking_surface",
        "src": "/assets/map/parking-surface1-0b039a14bc.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "0.0000%",
          "width": "100.0138%",
          "height": "99.9931%"
        },
        "innerStyle": {
          "top": "-1.08%",
          "right": "-0.54%",
          "bottom": "-1.08%",
          "left": "-0.54%"
        }
      },
      {
        "name": "marking_01",
        "src": "/assets/map/marking2-1f4dcbeab0.svg",
        "boxStyle": {
          "left": "30.1766%",
          "top": "18.1022%",
          "width": "22.4169%",
          "height": "22.4122%"
        },
        "innerStyle": {
          "top": "-3.78%",
          "right": "-0.95%",
          "bottom": "-3.78%",
          "left": "-0.95%"
        }
      },
      {
        "name": "marking_02",
        "src": "/assets/map/marking2-1f4dcbeab0.svg",
        "boxStyle": {
          "left": "44.8338%",
          "top": "32.7564%",
          "width": "22.4169%",
          "height": "22.4122%"
        },
        "innerStyle": {
          "top": "-3.78%",
          "right": "-0.95%",
          "bottom": "-3.78%",
          "left": "-0.95%"
        }
      },
      {
        "name": "marking_03",
        "src": "/assets/map/marking2-1f4dcbeab0.svg",
        "boxStyle": {
          "left": "59.4910%",
          "top": "47.4105%",
          "width": "22.4169%",
          "height": "22.4122%"
        },
        "innerStyle": {
          "top": "-3.78%",
          "right": "-0.95%",
          "bottom": "-3.78%",
          "left": "-0.95%"
        }
      }
    ],
    "marker": {
      "name": "marker-parking_main",
      "boxLeftPct": "35.3497%",
      "boxTopPct": "18.1022%",
      "canvasCenterLeftPct": 82.5,
      "canvasCenterTopPct": 60.8
    }
  },
  {
    "id": "object-cabin_30_3",
    "boxStyle": {
      "top": "67.21%",
      "right": "23.92%",
      "bottom": "20.55%",
      "left": "67.64%"
    },
    "sprites": [
      {
        "name": "shadow",
        "src": "/assets/map/shadow3-e6e0b855e4.svg",
        "boxStyle": {
          "left": "4.3893%",
          "top": "57.3698%",
          "width": "95.5946%",
          "height": "42.6519%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-left",
        "src": "/assets/map/terrace-left3-70ddbc4e21.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "66.3807%",
          "width": "43.0849%",
          "height": "24.0292%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-right",
        "src": "/assets/map/terrace-right3-5faf242b8a.svg",
        "boxStyle": {
          "left": "43.4349%",
          "top": "65.7800%",
          "width": "44.4313%",
          "height": "24.6300%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "terrace-top",
        "src": "/assets/map/terrace-top3-628c2ecfed.svg",
        "boxStyle": {
          "left": "0.3501%",
          "top": "46.5566%",
          "width": "87.5162%",
          "height": "39.0475%"
        },
        "innerStyle": {
          "top": "-1.38%",
          "right": "-0.69%",
          "bottom": "-1.38%",
          "left": "-0.69%"
        }
      },
      {
        "name": "terrace_canopy_shadow",
        "src": "/assets/map/terrace-canopy-shadow3-18fc60ed32.svg",
        "boxStyle": {
          "left": "3.0429%",
          "top": "61.9353%",
          "width": "49.8169%",
          "height": "22.2270%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-left",
        "src": "/assets/map/body-floor1-left3-5f61d02c05.svg",
        "boxStyle": {
          "left": "11.1213%",
          "top": "39.9486%",
          "width": "43.0849%",
          "height": "40.8497%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "body_floor_1-right",
        "src": "/assets/map/body-floor1-right3-fb45d705f2.svg",
        "boxStyle": {
          "left": "54.2062%",
          "top": "44.1537%",
          "width": "33.6601%",
          "height": "36.6446%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "58.1627%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "timber_seam",
        "src": "/assets/map/timber-seam3-5f8afe5954.svg",
        "boxStyle": {
          "left": "55.5526%",
          "top": "50.8098%",
          "width": "30.9673%",
          "height": "13.8168%"
        },
        "innerStyle": {
          "top": "-2.72%",
          "right": "-0.68%",
          "bottom": "-2.72%",
          "left": "-0.68%"
        }
      },
      {
        "name": "panoramic_window-facade",
        "src": "/assets/map/panoramic-window-facade3-f01d372be5.svg",
        "boxStyle": {
          "left": "17.0185%",
          "top": "45.7036%",
          "width": "31.0211%",
          "height": "30.6613%"
        },
        "innerStyle": {
          "top": "-2.25%",
          "right": "-2.5%",
          "bottom": "-2.25%",
          "left": "-2.5%"
        }
      },
      {
        "name": "window_mullion",
        "src": "/assets/map/window-mullion2-123d9043f8.svg",
        "boxStyle": {
          "left": "32.4618%",
          "top": "52.6600%",
          "width": "0.0000%",
          "height": "16.8205%"
        },
        "innerStyle": {
          "top": "0",
          "right": "-0.5px",
          "bottom": "0",
          "left": "-0.5px"
        }
      },
      {
        "name": "window_warm_reflection",
        "src": "/assets/map/window-warm-reflection3-42528af504.svg",
        "boxStyle": {
          "left": "18.2976%",
          "top": "57.7542%",
          "width": "28.3283%",
          "height": "17.4452%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "side_panoramic_window",
        "src": "/assets/map/side-panoramic-window3-60f979df58.svg",
        "boxStyle": {
          "left": "59.0532%",
          "top": "50.2211%",
          "width": "22.2156%",
          "height": "24.3296%"
        },
        "innerStyle": {
          "top": "-2.47%",
          "right": "-3.03%",
          "bottom": "-2.47%",
          "left": "-3.03%"
        }
      },
      {
        "name": "flat_roof-left",
        "src": "/assets/map/flat-roof-left2-c9c70d2b12.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "38.0623%",
          "width": "49.8169%",
          "height": "26.0717%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-right",
        "src": "/assets/map/flat-roof-right2-d8e3efadff.svg",
        "boxStyle": {
          "left": "49.8169%",
          "top": "40.3090%",
          "width": "44.7813%",
          "height": "23.8250%"
        },
        "innerStyle": {
          "top": "0",
          "right": "0",
          "bottom": "0",
          "left": "0"
        }
      },
      {
        "name": "flat_roof-top",
        "src": "/assets/map/flat-roof-top2-96b3d06ce1.svg",
        "boxStyle": {
          "left": "0.0000%",
          "top": "18.0820%",
          "width": "94.5982%",
          "height": "42.2073%"
        },
        "innerStyle": {
          "top": "-1.28%",
          "right": "-0.64%",
          "bottom": "-1.28%",
          "left": "-0.64%"
        }
      }
    ],
    "marker": {
      "name": "marker-cabin_30_3",
      "boxLeftPct": "26.6588%",
      "boxTopPct": "-1.2015%",
      "canvasCenterLeftPct": 71.82,
      "canvasCenterTopPct": 69.56
    }
  }
];
