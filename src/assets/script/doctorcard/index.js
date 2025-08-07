
//模擬登入
var CardErrMsg = "";
var isClick = true;

// $(document).ready(function () {
//     $('#DoctorCardLogin').click(function (e) {
//         if (isClick) {
//             isClick = false;
//             CheckBrowserAndLoad();
//             if (hca) {
//                 getCardInfo($(this).attr("XVAL"));
//             } else {
//                 swal("失敗!", "找不到驅動程式", "error");
//             }
//         }
//         setTimeout(function () {
//             isClick = true;
//         }, 1000);
//     });
// });

function getCardInfo(pin) {
    var res = {
        success: 'N',
        message: '',
        object: {}
    }

    ////var _Account = $("#userAccount").val();
    var _outputMsg = "";//輸出訊息(Demo用)
    ////$("#HCACardInfo").val("");//清空

    ////_outputMsg += "帳號："+_Account;
    ////$("#HCACardInfo").val(_outputMsg);

    var _InitMsg = InitHCAModuleAndStarSession(pin);
    _outputMsg = _InitMsg != "" ? "\n" + _InitMsg : "\n模組與Session初始化成功！";
    ////$("#HCACardInfo").val(_outputMsg);

    if (_InitMsg != "") {
        // swal("失敗!", _outputMsg, "error")
        res.message = _outputMsg;
        return res;
    }//Init失敗即返回

    //開始取得卡片中的資訊
    ////_outputMsg +="\n開始取得卡片資料....";
    ////$("#HCACardInfo").val(_outputMsg);

    //卡片版本
    var _CardVer = hca.ATL_GetCardHCACardVersion(_m_hModule);
    var _CardVarError = GetAndOutputErrorMessage();
    if (_CardVarError != "") {
        _outputMsg += "\n讀取卡片版本錯誤 ," + _CardVarError;
        // swal("失敗!", _outputMsg, "error")
        ////$("#HCACardInfo").val(_outputMsg);
        res.message = _outputMsg;
        return res;
    }
    ////_outputMsg +="\n卡片版本（非必要步驟）："+ _CardVer;
    ////$("#HCACardInfo").val(_outputMsg);

    //卡片類別
    var _CardType = hca.ATL_GetHCACardType(_m_hModule);
    var _CardTypeError = GetAndOutputErrorMessage();
    if (_CardTypeError != "") {
        _outputMsg = "\n讀取卡片類別錯誤 ," + _CardTypeError;
        // swal("失敗!", _outputMsg, "error")
        ////$("#HCACardInfo").val(_outputMsg);
        res.message = _outputMsg;
        return res;
    }

    ////var _CardTypeCnName = _CardType == 0 ? "醫事機構卡" : "醫事人員卡";//0=醫事機構卡 ; 1=醫事人員卡
    ////_outputMsg +="\n卡片類別（除模組/Session外的必要步驟）："+ _CardTypeCnName;
    ////$("#HCACardInfo").val(_outputMsg);

    //卡片持有單位/人的基本資訊
    var _CardBaseData = hca.ATL_GetHCABasicData(_m_hModule);
    var _CardBaseDataError = GetAndOutputErrorMessage();
    if (_CardBaseDataError != "") {
        _outputMsg = "\n讀取卡片基本資料錯誤 ," + _CardBaseDataError;
        ////$("#HCACardInfo").val(_outputMsg);
        // swal("失敗!", _outputMsg, "error")
        res.message = _outputMsg;
        return res;
    }

    var _CardBaseDataArray = _CardBaseData.toArray();//轉陣列 , 機構卡（7欄位）和人員卡（5欄位）的資料欄位不同。

    if (_CardType == 0) {
        ////_outputMsg +="\n醫事機構代碼:" + _CardBaseDataArray[0] ;
        ////_outputMsg +="\n醫事機構名稱:" + _CardBaseDataArray[1] ;
        ////_outputMsg +="\n卡次:" + _CardBaseDataArray[2] ;
        ////_outputMsg +="\n醫事機構種類:" + _CardBaseDataArray[3] ;
        ////_outputMsg +="\n醫事機構類型:" + _CardBaseDataArray[4] ;
        ////_outputMsg +="\n醫事機構地址:" + _CardBaseDataArray[5] ;
        ////_outputMsg +="\n醫事機構聯絡電話:" + _CardBaseDataArray[6] ;
        ////_outputMsg += "\n醫事機構擁有者:" + _CardBaseDataArray[7];
        _outputMsg = "請使用醫事人員卡!!";
        // swal("失敗!", _outputMsg, "error")
        res.message = _outputMsg;
        return res;
    }
    else if (_CardType == 1) {
        ////_outputMsg +="\n醫事人員中文姓名:" + _CardBaseDataArray[0] ;
        ////_outputMsg +="\n醫事人員英文姓名:" + _CardBaseDataArray[1] ;
        ////_outputMsg +="\n醫事人員性別:" + _CardBaseDataArray[2] ;
        ////_outputMsg +="\n醫事人員出生日期:" + _CardBaseDataArray[3] ;
        ////_outputMsg +="\n醫事人員身分證號:" + _CardBaseDataArray[4] ;
        ////_outputMsg += "\n醫事人員類別:" + _CardBaseDataArray[5];
        //卡片序號(SerialNo) , 跟印在卡片上的一樣
        var _CardSN = hca.ATL_GetHCACardSN(_m_hModule); ////卡片序號
        var _CardSNError = GetAndOutputErrorMessage();
        if (_CardSNError != "") {
            _outputMsg = "\n讀取卡片序號錯誤 ," + _CardSNError;
            ////$("#HCACardInfo").val(_outputMsg);
            // swal("失敗!", _outputMsg, "error")
            res.message = _outputMsg;
            return res;
        }

        _outputMsg += "\n卡片序號：" + _CardSN;
        ////$("#HCACardInfo").val(_outputMsg);

        //卡片的是否支援RSA、發行/有效/到期日期、是否開卡等資訊
        var _CardInfoData = hca.ATL_GetHCACardInfo(_m_hModule);
        var _CardInfoDataError = GetAndOutputErrorMessage();
        if (_CardInfoDataError != "") {
            _outputMsg = "\n讀取卡片資訊錯誤 ," + _CardInfoDataError;
            // swal("失敗!", _outputMsg, "error")
            ////$("#HCACardInfo").val(_outputMsg);
            res.message = _outputMsg;
            return res;
        }
        var _CardInfoDataArray = _CardInfoData.toArray();

        ////_outputMsg += "\n已經完成資料讀取，關閉Session與模組...";


        hca.ATL_CloseSession(_m_hModule, _m_hSession);
        var _CloseSessionError = GetAndOutputErrorMessage();
        CardErrMsg += _CloseSessionError == "" ? "" : "\n關閉Session錯誤 ," + _CloseSessionError;

        hca.ATL_CloseModule(_m_hModule);
        var _CloseModuleError = GetAndOutputErrorMessage();
        CardErrMsg += _CloseModuleError == "" ? "" : "\n關閉模組錯誤 ," + _CloseModuleError;

        ////_outputMsg += "\n卡片" + (_CardInfoDataArray[0] == "0" ? "不" : "") + "支援產生RSA金鑰";
        ////_outputMsg += "\n卡片發行日期" + _CardInfoDataArray[1];
        ////_outputMsg += "\n卡片有效日期起始日" + _CardInfoDataArray[2].substr(0, 7);
        ////_outputMsg += "\n卡片有效日期結束日" + _CardInfoDataArray[2].substr(7, 7);
        ////_outputMsg += "\n卡片狀態：" + (_CardInfoDataArray[3] == "1" ? "已" : "未") + "開卡";
        ////_outputMsg += "\n卡片可用狀態：" + (_CardInfoDataArray[4] == "0" ? "使用中" : "已終止");
        ////$("#HCACardInfo").val(_outputMsg);

        //// 卡片序號 、 卡片有效日期起始日 、 卡片有效日期結束日 、 卡片狀態 、 卡片可用狀態

        // CheckDoctorCardLogin(_CardSN, ADLinkUrl)
        res.success = 'Y';
        res.message = _outputMsg;
        res.object = {
            card_sn: _CardSN
        }

        return res;
    }

    // if (CardErrMsg != "") {
    //     swal("失敗!", CardErrMsg, "error")
    // }
}



//HCAServiSign所會用到的全域變數
var HCAPKCS11_MODULE = "HCAPKCS11.dll"//用於初始化模組
var CKF_RW_SESSION = 0x00000002;//用於初始化Session
var CKF_SERIAL_SESSION = 0x00000004;//用於初始化Session
var _m_hModule = 0;//紀錄模組的id值
var _m_hSession = 0;//紀錄Session的id值

///初始化模組與Session
function InitHCAModuleAndStarSession(pin) {

    var _userPin = pin;
    var _msg = "";
    _m_hModule = hca.ATL_InitModule(HCAPKCS11_MODULE, "");
    var _m_hModuleErrorCode = hca.ATL_GetErrorCode();
    if (_m_hModuleErrorCode != 0) {
        _msg = "模組初始化失敗 ," + GetAndOutputErrorMessage();
        return _msg;
    }


    _m_hSession = hca.ATL_InitSession(_m_hModule, CKF_RW_SESSION | CKF_SERIAL_SESSION, _userPin);
    var _m_hSessionErrorCode = hca.ATL_GetErrorCode();
    if (_m_hSessionErrorCode != 0) {
        _msg = "Session初始化失敗 ," + GetAndOutputErrorMessage();
        return _msg;
    }
    return _msg;
}

/*
機制：
只要在執行ATL_系列函式後再呼叫ATL_GetErrorCode函式
就能獲取Error_Code，獲取同時轉換成文字輸出
*/
function GetAndOutputErrorMessage() {
    var Error_Code = hca.ATL_GetErrorCode();
    if (Error_Code == 0) { return ""; }
    return "錯誤訊息：" + GetErrorMessage(parseInt(Error_Code)) + "(" + Error_Code + ")";
}


function validValue() {
    var _msg = "";
    //if($("#userAccount").val()==""){
    //   _msg += "請輸入帳號";
    //}

    if ($("#Pin").val() == "") {
        _msg += "請輸入Pin碼";
    }
    return _msg;
}
