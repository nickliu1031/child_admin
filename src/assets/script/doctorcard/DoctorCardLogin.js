function CheckDoctorCardLogin(CardID, SysUrl)
{
    $.ajax({
        type: "POST",
        url: '/API/CheckDoctorCardLogin',
        data: {
            CardID: CardID
        },
        async: false,
        success: function (succval) {
            if(succval.Status !="")
            {
                if(succval.Status=="1")
                {
                    location.href = SysUrl + "/SSO/ChkLogin";
                }
                else if (succval.Status == "-1")
                {
                    swal("Err!", succval.Msg, "error")
                }
            }
            else
            {
                swal("Err!", "登入失敗", "error")
            }
            //if(succval.ErrMsg !="")
            //{
            //    swal("Err!", succval.ErrMsg, "error")
            //}
            //else if(succval.Msg !="")
            //{
            //    swal("Good job!", succval.Msg, "success")
            //    setTimeout(function () {
            //        location.href = "/DoctorCard?FormID=" + $("#FormID").val();
            //    }, 2000);                          
            //}
            //else
            //{
            //    swal("Err!", "綁定失敗", "error")
            //}
        },
        error: function (ajaxOptions, thrownError) {
            swal("Err!", "登入失敗", "error")
        }
    })
}