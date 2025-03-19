
sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/core/BusyIndicator",
  'sap/m/MessageBox',
  "sap/m/MessageToast",
  'sap/ui/core/library',
  "payoutdev/model/formatter",
  "sap/ui/core/Fragment",
  

], function (Controller, JSONModel, BusyIndicator, MessageBox, MessageToast, coreLibrary, formatter, Fragment) {
  "use strict";
  var ValueState = coreLibrary.ValueState;
  return Controller.extend("payoutdev.controller.monthly_process_job", {
    formatter:formatter,
/**
* Initialization function called when the view is instantiated.
*
* @function
* @private
*/
onInit: function () {
var that = this; // Store reference to the current context
this.CurrentPage = 0;
this.PageSize = 100; // Assuming each page contains 100 records
this.getView().setModel(
  new JSONModel({
    currentRange: "Showing 1",
  }),
  "oView"
);
// Retrieve the Owner Component and Router
that.oOwnerComponent = that.getOwnerComponent();
that.oRouter = sap.ui.core.UIComponent.getRouterFor(that).getRoute(
  "RouteMonthlyProcessJob"
);

// Attach a matched event handler to the router
that.oRouter.attachMatched(that.onRouteMatched, that);

      // Retrieve the global model
      that.globalModel = that.getOwnerComponent().getModel("globalModel");

      // Create a new JSON model using the global model
      var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

      // Set size limit for the model
      oModel.setSizeLimit(500);

      // Set the created model to the view with the name 'oModel'
      that.getView().setModel(oModel, "oModel");

      // Retrieve the URL property from the global model and assign it to 'URL' property of 'that' object
      that.URL = that.globalModel.URL;

      that.onLoadGroupIDs();
  // var oModel = new sap.ui.model.json.JSONModel({
  //   Groups: [
  //     {
  //       GroupID: "100012",
  //       Approve: false, FurtherReview: false,
  //       Payouts: [
  //         { PayoutID: "0000112", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000113", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000114", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000115", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000116", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000117", Approve: true, FurtherReview: false, Comment: "Please review revenue for 12/2023" }
  //       ]
  //     },
  //     {
  //       GroupID: "100013",
  //       Approve: false, FurtherReview: false,
  //       Payouts: [
  //         { PayoutID: "0000118", Approve: false, FurtherReview: true, Comment: "Please correct the expenses for 11/2022" },
  //         { PayoutID: "0000119", Approve: true, FurtherReview: true, Comment: "" },
  //         { PayoutID: "0000120", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000121", Approve: true, FurtherReview: false, Comment: "" },
  //         { PayoutID: "0000122", Approve: true, FurtherReview: true, Comment: "Please review revenue for 12/2022" },
  //         { PayoutID: "0000123", Approve: true, FurtherReview: false, Comment: "" }
  //       ]
  //     }
  //   ]
  // });
  // this.getView().setModel(oModel);
},

onRouteMatched: function(){
  this.getView().byId("method").setSelectedKey("Management Approval");
  this.getView().byId("method").setText("Management Approval");
},

onLoadGroupIDs: function(){
  let that = this;
  let monthlyprocessID = that.globalModel.monthlyprocessID
    if (monthlyprocessID) {
      BusyIndicator.show(0);
      jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              async: false,
              contentType: "application/json",
              url: that.URL + `/getapprovalmonpro?M.APPROVAL_STATUS=NOT_APPROVED&M.GROUP_ID=${monthlyprocessID}`,
              dataType: "json",
              success: function (data) {
                BusyIndicator.hide();
                // Loop through each group and its payouts
data.data.forEach(group => {
  
  group.PAYOUT.forEach(payout => {
    if (payout.COMMENTS) {
      payout.FurtherReview = true
  }
      payout.PAYOUT.forEach(innerPayout => {

          if (!innerPayout.PARTNER_ID) {
              innerPayout.PARTNER_ID = "CI";
          }
          if (!innerPayout.PARTNER_DESCRIPTION) {
              innerPayout.PARTNER_DESCRIPTION = "Carried Interest";
          }
        
      });
  });
});
              
                var oModelGetGroup = new JSONModel(data);
                oModelGetGroup.setSizeLimit(9999999);
                that.getView().setModel(oModelGetGroup, "oModelGetGroup");
                that.byId("footerbar").setVisible(true);
                that.byId("groupid").setValueState("None")
                that.byId("groupid").setValueStateText("")
              },
              error: function (e) {
                BusyIndicator.hide();
                console.log("error", e);
              },
            });
// 			} else {
//         BusyIndicator.show(0);
//             // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
//             setTimeout(function () {
//                 // Hide Busy Indicator after the delay
//                 BusyIndicator.hide();
//             // Perform AJAX call to fetch monthly data
// 			jQuery.ajax({
//               type: "GET",
//               headers: {
//                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
//               },
//               async: false,
//               contentType: "application/json",
//               // url: that.URL + "/getmonprosavedata?APPROVAL_STATUS=NOT_APPROVED",
//               url: that.URL + "/getapprovalmonpro?M.APPROVAL_STATUS=NOT_APPROVED",
//               dataType: "json",
//               success: function (data) {
//                 BusyIndicator.hide();
//                 // let grouplen = data.data;
//                 // for (let i = 0; i < grouplen.length; i++) {
//                 //   grouplen.map(elem=>{
//                 //     if (elem) {
//                 //       elem.Approve = false;
//                 //       elem.FurtherReview = false;
//                 //     }
//                 //   })
//                 //   const element = grouplen[i].PAYOUT;
//                 //   element.map(ele=>{
//                 //       if (ele) {
//                 //         ele.Approve = false
//                 //         ele.FurtherReview = false
//                 //       }
                    
//                 //     })
               
//                 // }

//                 // Loop through each group and its payouts
// data.data.forEach(group => {
//   group.PAYOUT.forEach(payout => {
//       payout.PAYOUT.forEach(innerPayout => {
//           if (!innerPayout.PARTNER_ID) {
//               innerPayout.PARTNER_ID = "CI";
//           }
//           if (!innerPayout.PARTNER_DESCRIPTION) {
//               innerPayout.PARTNER_DESCRIPTION = "Carried Interest";
//           }
//       });
//   });
// });

// console.log(data);
              
//                 var oModelGetGroup = new JSONModel(data);
//                 oModelGetGroup.setSizeLimit(9999999);
//                 that.getView().setModel(oModelGetGroup, "oModelGetGroup");
//               },
//               error: function (e) {
//                 BusyIndicator.hide();
//                 console.log("error", e);
//               },
//             });
//           });
  } else {
    BusyIndicator.show(0);
                // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
                setTimeout(function () {
                    // Hide Busy Indicator after the delay
                    BusyIndicator.hide();
                // Perform AJAX call to fetch monthly data
          jQuery.ajax({
                  type: "GET",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  async: false,
                  contentType: "application/json",
                  url: that.URL + "/getgroupids",
                  dataType: "json",
                  success: function (data) {
                    // Get unique states using Set
                    const uniqueSources = [...new Set(data.data.map(item => item.SOURCE))];
                    var oModelLoadSource = new JSONModel(uniqueSources);
                    oModelLoadSource.setSizeLimit(9999999);
                    that.getView().setModel(oModelLoadSource, "oModelLoadSource");
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                  },
                });
              });
  }
//     // Show Busy Indicator during the AJAX request
//     BusyIndicator.show(0);

//     // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
//     setTimeout(function () {
//         // Hide Busy Indicator after the delay
//         BusyIndicator.hide();
//     // Perform AJAX call to fetch monthly data
//     jQuery.ajax({
//       type: "GET",
//       headers: {
//         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
//       },
//       async: false,
//       contentType: "application/json",
//       url: that.URL + "/getmonprosavedata?APPROVAL_STATUS=NOT_APPROVED",
//       dataType: "json",
//       success: function (data) {
//         let grouplen = data.Groups;
//         for (let i = 0; i < grouplen.length; i++) {
//           grouplen.map(elem=>{
//             if (elem) {
//               elem.Approve = false;
//               elem.FurtherReview = false;
//             }
//           })
//           const element = grouplen[i].Payouts;
//           element.map(ele=>{
//               if (ele) {
//                 ele.Approve = false
//                 ele.FurtherReview = false
//               }
//               if (ele.PAYOUT_CURRENT_BALANCE) {
//                 // Format the number as currency with a space between $ and the value
// let formattedBalance = new Intl.NumberFormat('en-US', {
//   style: 'currency',
//   currency: 'USD',
//   currencyDisplay: 'narrowSymbol', // Uses the narrow symbol to format
//   minimumFractionDigits: 2,
//   maximumFractionDigits: 2
// }).format(ele.PAYOUT_CURRENT_BALANCE);

// // Add a space between the dollar symbol and the value
// ele.PAYOUT_CURRENT_BALANCE = formattedBalance.replace('$', '$ ');
//               }
//             })
       
//         }
//         // data.Groups.map(element=>{
//         //   if (element) {
//         //     element.Approve = ""
//         //   }
//         // })
//         var oModelGetGroup = new JSONModel(data);
//         oModelGetGroup.setSizeLimit(9999999);
//         that.getView().setModel(oModelGetGroup, "oModelGetGroup");
      
//       },
//       error: function (e) {
//         console.log("error", e);
//       },
//     });
//   });
},

onRefresh: function(){
this.onSearch();
},
onSaveComments:function(){
// Get the model
var oModel = this.getView().getModel("oModelGetGroup");

// Get the data (groups)
var aGroups = oModel.getData();
const result = [];

aGroups.data.forEach(group => {
  if (group.COMMENTS) {
    // If COMMENTS exist at the group level, push only the group-level info and ignore the payout-level comments.
    result.push({
      COMMENTS: group.COMMENTS,
      GRP_ID: group.GROUP_ID
    });
  } else {
    // Only if there are no group-level comments, check for payout-level comments.
    group.PAYOUT.forEach(payout => {
      if (payout.COMMENTS) {
        result.push({
          COMMENTS: payout.COMMENTS,
          GRP_ID: group.GROUP_ID,
          PAYOUT_ID: payout.PAYOUT_ID
        });
      }
    });
  }
});

let that = this;
BusyIndicator.show(0);
  $.ajax({
      url: that.URL + "/updatemonproapprovalcomments",
      method: "PUT",
      headers: {
          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      },
      contentType: "application/json",
      data: JSON.stringify(result),
      success: function (response) {
        BusyIndicator.hide();
         MessageBox.success("Comments updated successfully");
         that.onSearch();
      },
      error: function (error) {
        BusyIndicator.hide();
          MessageBox.error(error.responseText);
      }
  });
},
onApproveGroupSelect: function(oEvent) {
  // Get the selected state of the Group-level "Approve" checkbox
  var bSelected = oEvent.getParameter("selected");
  // Get the context of the selected group
  var oContext = oEvent.getSource().getBindingContext("oModelGetGroup");
  // Get the Group data (including Payouts)
  var oGroupData = oContext.getObject();
  // Set the Group-level "Approve" field
  oGroupData.Approve = bSelected;

  // If "Approve" is selected, unselect "Further Review"
  if (bSelected) {
      oGroupData.FurtherReview = false; // Unselect "Further Review" at Group level
  }

  // Loop through the Payouts and set the 'Approve' and 'FurtherReview' fields for each Payout
  if (oGroupData.PAYOUT) {
      oGroupData.PAYOUT.forEach(function (payout) {
          payout.Approve = bSelected;
          if (bSelected) {
              payout.FurtherReview = false; // Unselect "Further Review" for each Payout
          }
      });
  }

  // Refresh the model to apply changes and update the UI
  oContext.getModel().refresh(true);
},

onFurtherReviewSelect: function(oEvent) {
// Get the selected state of the "Further Review" checkbox
var bSelected = oEvent.getParameter("selected");

// Get the context of the selected group
var oContext = oEvent.getSource().getBindingContext("oModelGetGroup");

// Get the Group data (including Payouts)
var oGroupData = oContext.getObject(); 
// Set the Group-level "Further Review" field
oGroupData.FurtherReview = bSelected;

// If "Further Review" is selected, unselect "Approve"
if (bSelected) {
    oGroupData.Approve = false; // Unselect "Approve" at Group level
}

// Loop through the Payouts and set the 'FurtherReview' and 'Approve' fields for each Payout
if (oGroupData.PAYOUT) {
    oGroupData.PAYOUT.forEach(function (payout) {
        payout.FurtherReview = bSelected;
        if (bSelected) {
            payout.Approve = false; // Unselect "Approve" for each Payout
        }
    });
}

// Refresh the model to apply changes and update the UI
oContext.getModel().refresh(true);
},

onPressApprove: function(oEvent){
 
  // Get the model
  var oModel = this.getView().getModel("oModelGetGroup");

  // Get the data (groups)
  var aGroups = oModel.getData();

  const selectedPayoutId = aGroups.data.flatMap(group => group.PAYOUT.filter(payout => payout.Approve)).map(payout => payout.PAYOUT_ID);

let that = this;
const selectedPayouts = aGroups.data.flatMap(group => group.PAYOUT.filter(payout => payout.Approve && payout.PAYOUT_ID));

const payoutsString = selectedPayouts.flatMap(item => item.PAYOUT.map(payout => 
  `${item.PAYOUT_ID}`
)).join(",");

if (selectedPayouts.length != 0) {
  // Collecting all PAYOUT entries into a string
  

// Group payouts by PAYOUT_ID
const groupedByPayoutId = selectedPayouts.reduce((acc, payout) => {
  if (!acc[payout.PAYOUT_ID]) {
      acc[payout.PAYOUT_ID] = [];
  }
  acc[payout.PAYOUT_ID].push(payout);
  return acc;
}, {});
let getmonthyear = selectedPayouts.reduce((max, payout) => {
  return new Date(payout.MONTH_YEAR.split('-').reverse().join('-')) > new Date(max.MONTH_YEAR.split('-').reverse().join('-'))
      ? payout
      : max;
});
onsavecomment(aGroups)
jQuery.ajax({
  type: "GET",
  headers: {
    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
  },
  async: false,
  contentType: "application/json",
  url: that.URL + `/getapprovalmonpro?M.APPROVAL_STATUS=NOT_APPROVED&M.PAYOUT_ID=${payoutsString}`,
  dataType: "json",
  success: function (data) {
    function getAllMonthYearsWithComments(data, targetMonthYear) {
      const [targetMonth, targetYear] = targetMonthYear.split('-').map(Number);
      const results = {};

      data.data.forEach(group => {
        group.PAYOUT.forEach(payout => {
          const [currMonth, currYear] = payout.MONTH_YEAR.split('-').map(Number);

          if (payout.COMMENTS && payout.COMMENTS.trim() !== "" &&
              (currYear < targetYear || (currYear === targetYear && currMonth < targetMonth))) {
            if (!results[payout.PAYOUT_ID]) {
              results[payout.PAYOUT_ID] = [];
            }
            results[payout.PAYOUT_ID].push(payout.MONTH_YEAR);
          }
        });
      });
      return results;
    }

    const targetMonthYear = getmonthyear.MONTH_YEAR;
    const monthYearsWithComments = getAllMonthYearsWithComments(data, targetMonthYear);
    const payoutIdsToDeselect = Object.keys(monthYearsWithComments);

    if (payoutIdsToDeselect.length > 0) {
      let message = "";

      payoutIdsToDeselect.forEach(payoutId => {
        message += `Payout ID ${payoutId} cannot be approved until the following previous months marked for 'Further Review' are resolved: ${monthYearsWithComments[payoutId].join(', ')}. Other selected payouts have been approved.\n`;
        
        // Deselect payoutId requiring review
        $(`#checkbox-${payoutId}`).prop("checked", false); // Adjust this selector for your UI if needed
      });

      MessageBox.warning(message, {
        title: "Warning",
        actions: [MessageBox.Action.OK],
        emphasizedAction: MessageBox.Action.OK
      });
    }

    const approvedPayoutIds = payoutsString
      .split(',')
      .map(id => id.trim())
      .filter(id => !payoutIdsToDeselect.includes(id));
    // approvedPayoutIds.forEach(selectedPayoutId => {
    //   const relatedPayouts = data.data.flatMap(group =>
    //     group.PAYOUT.filter(payout => payout.PAYOUT_ID === selectedPayoutId)
    //   );

      const payoutWithMaxPeriod = selectedPayouts.reduce((max, payout) => {
        return new Date(payout.MONTH_YEAR.split('-').reverse().join('-')) > new Date(max.MONTH_YEAR.split('-').reverse().join('-'))
          ? payout
          : max;
      });
      const payoutWithMinPeriod = selectedPayouts.reduce((min, payout) => {
        return new Date(payout.MONTH_YEAR.split('-').reverse().join('-')) < new Date(min.MONTH_YEAR.split('-').reverse().join('-'))
          ? payout
          : min;
      });

      const split = payoutWithMaxPeriod.MONTH_YEAR.split("-").reverse().join("-");
      const inputdata = {
        "PAYOUT_IDS": approvedPayoutIds,
        "PERIOD": split,
        "CREATED_BY": that.globalModel.userinfoo
      };
      const minimum = payoutWithMinPeriod.MONTH_YEAR;
      const maximum = payoutWithMaxPeriod.MONTH_YEAR;
      const datesInRange = [];
      let [startYear, startMonth] = minimum.split("-").map(Number).reverse();
      let [endYear, endMonth] = maximum.split("-").map(Number).reverse();

      for (let year = startYear; year <= endYear; year++) {
        const monthStart = year === startYear ? startMonth : 1;
        const monthEnd = year === endYear ? endMonth : 12;
        for (let month = monthStart; month <= monthEnd; month++) {
          datesInRange.push(year.toString() + ('0' + month).slice(-2));
        }
      }

      const resultdate = datesInRange.join(",");
      const pay = selectedPayoutId.toString();
      const Payload = {
        "PAYOUT_ID": pay,
        "INDATE": resultdate,
        "created_by": that.globalModel.userinfoo
      };

      // MessageBox.show(
      //   "Do you want to approve the data?",
      //   MessageBox.Icon.QUESTION,
      //   "Confirmation",
      //   [MessageBox.Action.YES, MessageBox.Action.NO],
      //   function (oAction) {
      //     if (oAction === MessageBox.Action.YES) {
            BusyIndicator.show(0);
            $.ajax({
              url: that.URL + "/payoutapprove",
              method: "POST",
              headers: { auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" },
              contentType: "application/json",
              data: JSON.stringify(inputdata),
              success: function () {
                BusyIndicator.hide();
                MessageToast.show("Approved data sent successfully");
                that.onSearch();

                $.ajax({
                  url: that.URL + "/payoutstatement",
                  type: 'POST',
                  headers: { auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" },
                  data: JSON.stringify(Payload),
                  contentType: 'application/json; charset=utf-8',
                  dataType: "json",
                });

                const crunpayload = { "PAYOUT_ID": pay, "MONTH": resultdate };
                $.ajax({
                  url: that.URL + "/c_run_sac",
                  type: 'POST',
                  headers: { auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" },
                  data: JSON.stringify(crunpayload),
                  contentType: "application/json",
                  dataType: "json",
                });

                const savemonthlyprocessauditlogs = [{
                  "CREATED_BY": that.globalModel.userinfoo,
                  "REQUEST_MODE": "NEW",
                  "DESCRIPTION": `Monthly Process and Final Recap details have been saved for Payout ID ${pay} and Month ${resultdate} from Supervisor Approval Dashboard`,
                  "OLD_VALUE": "N/A",
                  "NEW_VALUE": `${pay} for ${resultdate}`
                }];

                $.ajax({
                  url: that.URL + "/postAuditLogs",
                  type: 'POST',
                  headers: { auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" },
                  contentType: 'application/json; charset=utf-8',
                  dataType: 'json',
                  data: JSON.stringify(savemonthlyprocessauditlogs),
                });
              },
              error: function (error) {
                BusyIndicator.hide();
                MessageBox.error(error.responseText);
              }
            });
          // }
        // }
      // );
    // });
  }
});

} else {
  onsavecomment(aGroups)
}
             
function onsavecomment(aGroups) {
//   const comments = aGroups.data.flatMap(group => group.PAYOUT.filter(payout => payout.FurtherReview));
// if (comments.length != 0) {
const result = [];

aGroups.data.forEach(group => {
  if (group.COMMENTS) {
    // If COMMENTS exist at the group level, push only the group-level info and ignore the payout-level comments.
    result.push({
      COMMENTS: group.COMMENTS,
      GRP_ID: group.GROUP_ID
    });
  } else {
    // Only if there are no group-level comments, check for payout-level comments.
    group.PAYOUT.forEach(payout => {
      if (payout.COMMENTS) {
        result.push({
          // COMMENTS: payout.COMMENTS,
          // GRP_ID: group.GROUP_ID,
          // PAYOUT_ID: payout.PAYOUT_ID
          "COMMENTS": payout.COMMENTS,
    "GRP_ID": group.GROUP_ID,
    "PAYOUT_ID": payout.PAYOUT_ID,
	"PERIOD":payout.MONTH_YEAR

        });
      }
    });
  }
});

  BusyIndicator.show(0);
  $.ajax({
      url: that.URL + "/updatemonproapprovalcomments",
      method: "PUT",
      headers: {
          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      },
      contentType: "application/json",
      data: JSON.stringify(result),
      success: function (response) {
        BusyIndicator.hide();
         MessageToast.show("Comments updated successfully");
         that.onSearch();
         that.onExpandFirstLevel();
      },
      error: function (error) {
        BusyIndicator.hide();
          MessageBox.error(error.responseText);
      }
  });
}
// }

},

/**
     * Collapses all nodes in the tree table.
     *
     * @function
     * @private
     */
onCollapseAll: function () {
// Retrieve the tree table component by its ID
var oTreeTable = this.byId("treeTable");

// Collapse all nodes in the tree table
oTreeTable.collapseAll();
},

/**
* Expands the tree table to the first level.
*
* @function
* @private
*/
onExpandFirstLevel: function () {
// Retrieve the tree table component by its ID
var oTreeTable = this.byId("treeTable");

// Expand the tree table to the first level
oTreeTable.expandToLevel(2);
},

        handleItemPress: function (oEvent) {
          var oContext = oEvent
            .getSource()
            .getBindingContext("oModelGetGroup");
          // Get the path of the current context
          var sPath = oContext.getPath();
  
          // Retrieve the necessary data from the parent contexts
          var oModel = oContext.getModel();
          var sParentPath = sPath.replace(/\/PAYOUT\/0$/, "");
          this.sPayoutId = oModel.getProperty(sParentPath + "/PAYOUT_ID");

          this.sPartnerId = oModel.getProperty(sPath + "/PARTNER_ID");
if (this.sPartnerId == "CI") {
this.sPartnerId = ""
}
this.monthyear = oModel.getProperty(sParentPath + "/MONTH_YEAR");
  
          // BusyIndicator.show(0);
          var that = this;
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getapprovalwbsrecords?PAYOUT_ID=${this.sPayoutId}&PARTNER_ID=${this.sPartnerId}&M_Y=${this.monthyear}&PAGE=${that.CurrentPage}`,
            // url: that.URL + "/getmonprowbsrecords?PAYOUT_ID=" + sPayoutId + "&PROVISION_GROUP_ID=" + sProvisionGroupId + "&PARTNER_ID=" + sPartnerId,
            // url: that.URL + "/getwbsrecords_re?PAYOUT_ID=0000455&PROVISION_GROUP_ID=1&PARTNER_ID=17&PAGE=0",
            dataType: "json",
            async: true,
  
            success: function (data) {
              BusyIndicator.hide();
              var oModelgetwbstotal_records = new JSONModel(data);
              that
                .getView()
                .setModel(oModelgetwbstotal_records, "oModelgetwbstotal_records");
              if (data.data.length < 100) {
                that.getView().byId("idBtnNextFetch").setEnabled(false);
              } else {
                that.getView().byId("idBtnNextFetch").setEnabled(true);
              }
              var oModelgetwbsrecords_re = new JSONModel(data.data);
              that
                .getView()
                .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
              var startRecord = that.CurrentPage + 1;
              var endRecord = that.CurrentPage + data.data.length;
              that
                .getView()
                .getModel("oView")
                .setProperty(
                  "/currentRange",
                  "Showing " + startRecord + " to " + endRecord
                );
              // that.oRouter.navTo("detail", { layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
              var sNextLayout = "TwoColumnsBeginExpanded";
              that
                .getOwnerComponent()
                .getRouter()
                .navTo("approvalhistorydetail", { layout: sNextLayout });
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error: " + e);
            },
          });
        },
  
        onNextPage: function () {
          this.CurrentPage += this.PageSize;
          this.fetchData();
          this.getView().byId("idBtnBackFetch").setEnabled(true);
        },
  
        onBackPage: function () {
          if (this.CurrentPage >= this.PageSize) {
            this.CurrentPage -= this.PageSize;
            this.fetchData();
          }
          if (this.CurrentPage < this.PageSize) {
            this.getView().byId("idBtnBackFetch").setEnabled(false);
          }
        },
  
        fetchData: function () {
          var that = this;
  
          BusyIndicator.show(0);
  
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getapprovalwbsrecords?PAYOUT_ID=${that.sPayoutId}&PARTNER_ID=${that.sPartnerId}&M_Y=${that.monthyear}&PAGE=${that.CurrentPage}`,
            // url:
            //   that.URL +
            //   `/getmonprowbsrecords?PROCESS_ID=${that.processId}&PAYOUT_ID=${that.sPayoutId}&PARTNER_ID=${that.sPartnerId}&PAGE=${that.CurrentPage}`,
            dataType: "json",
            async: true,
  
            success: function (data) {
              BusyIndicator.hide();
              if (data.data.length < 100) {
                that.getView().byId("idBtnNextFetch").setEnabled(false);
              } else {
                that.getView().byId("idBtnNextFetch").setEnabled(true);
              }
  
              var oModelgetwbsrecords_re = new JSONModel(data.data);
              that
                .getView()
                .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
              var startRecord = that.CurrentPage + 1;
              var endRecord = that.CurrentPage + data.data.length;
              that
                .getView()
                .getModel("oView")
                .setProperty(
                  "/currentRange",
                  "Showing " + startRecord + " to " + endRecord
                );
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error: " + e);
            },
          });
        },

        handleFullScreen: function () {
          var sNextLayout = "MidColumnFullScreen";
          this.getOwnerComponent()
            .getRouter()
            .navTo("approvalhistorydetail", { layout: sNextLayout });
        },
  
        handleExitFullScreen: function () {
          var sNextLayout = "TwoColumnsBeginExpanded";
          this.getOwnerComponent()
            .getRouter()
            .navTo("approvalhistorydetail", { layout: sNextLayout });
        },
  
        handleClose: function (sChannelId, sEventId) {
          var sNextLayout = "OneColumn";
          this.getOwnerComponent().getRouter().navTo("RouteMonthlyProcessJob", { layout: sNextLayout });
        },

        onExportLineItems: function () {
          // Expand the tree table to ensure all data is visible
          var oTreeTable = this.byId("lineitemstable");
          // oTreeTable.expandToLevel(3);
  
          var aColumns = oTreeTable.getColumns();
  
          var oBinding = oTreeTable.getBinding();
  
          // Extract all data from the binding
          var aData = oBinding.getContexts().map(function (oContext) {
            return oContext.getObject();
          });
  
          let newData = [];
          aData.forEach((r) => {
            let rowDataJson = {
              // Process_ID: r.PROCESS_ID,
              // Accounting_Month: r.MONTH_YEAR,
              // Payout_ID: r.PAYOUT_ID,
              // Company_Code: r.COMPANY_CODE,
              // Expense_Venture: r.EXPENSE_VENTURE,
              // Revenue_Venture: r.REVENUE_VENTURE,
              // Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
              // Adjusted_Balance: r.ADJUSTMENT_BALANCE,
              // Total_: r.PENALTY_TOTAL,
              // Revenue: r.REVENUE,
              // Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
              // Status: r.STATUS,
              // Payout_Type: r.PAYOUT_TYPE,
              // Begin_Date: r.BEGIN_DATE,
              // End_Date: r.END_DATE,
              // Partner_Name: r.PARTNER_ID,
              // Partner_Description: r.PARTNER_DESCRIPTION,
              // Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
              // Total: r.PENALTY_TOTAL_2,
              Cost_Center: r.COST_CENTER,
              Provision_Type: r.PROVISION_TYPE,
              WBS: r.WBS,
              WBS_Description: r.WBS_DESCRITPTION,
              GL_Account: r.GL_ACCOUNT,
              Amount: r.AMOUNT,
              Equity_Group_ID: r.EQUITY_GROUP_ID,
              EQShare: r.EQSHARE,
              Interest_Type: r.INTEREST_TYPE,
              CI_Partner_Share: r.VALUE,
              Penalty_Percentage: r.PENALTY_PERCENTAGE,
              Owner_Total: r.Calculation,
              Document_Posting_Date: r.DOCUMENT_POSTING_DATE,
            };
            newData.push(rowDataJson);
          });
  
          // Create a JSON model with the retrieved data
          var aDataModel = new sap.ui.model.json.JSONModel(newData);
          this.getView().setModel(aDataModel, "myData");
  
          // Get the data from the model
          var myDataModel = this.getView().getModel("myData");
          var myResultsArray = myDataModel.getProperty("/");
  
          // Prompt user to confirm download
          sap.m.MessageBox.show(
            "Do you want to download the data?",
            sap.m.MessageBox.Icon.QUESTION,
            "Confirmation",
            [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
            function (oAction) {
              if (oAction === sap.m.MessageBox.Action.YES) {
                var workBook = XLSX.utils.book_new();
                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
  
                // Function to parse date string to Excel serial date format
                function parseDateString(dateString) {
                  var parts = dateString.split("-");
                  if (parts.length === 3) {
                    var day = parseInt(parts[0], 10);
                    var month = parseInt(parts[1], 10) - 1;
                    var year = parseInt(parts[2], 10);
                    return new Date(year, month, day);
                  }
                  return null;
                }
  
                // Get column headers from TreeTable
                var aColumns = oTreeTable.getColumns().map(function (oColumn) {
                  return oColumn.getLabel().getText();
                });
  
                // Iterate through each cell in worksheet and apply formatting
                var range = XLSX.utils.decode_range(workSheet["!ref"]);
                for (var rowNum = range.s.r; rowNum <= range.e.r; rowNum++) {
                  for (var colNum = range.s.c; colNum <= range.e.c; colNum++) {
                    var cellAddress = XLSX.utils.encode_cell({
                      r: rowNum,
                      c: colNum,
                    });
                    var cell = workSheet[cellAddress];
  
                    if (cell && cell.v) {
                      var columnHeader = aColumns[colNum];
  
                      if (columnHeader === "Process_ID") {
                        cell.t = "s"; // Text type for Process_ID column
                        workSheet[cellAddress].z = "@";
                      } else if (
                        columnHeader === "Begin_Date" ||
                        columnHeader === "End_Date" ||
                        columnHeader === "Document_Posting_Date"
                      ) {
                        var parsedDate = parseDateString(cell.v);
                        if (parsedDate) {
                          cell.t = "n"; // Numeric type for dates
                          cell.v =
                            (parsedDate.getTime() -
                              parsedDate.getTimezoneOffset() * 60000) /
                              86400000 +
                            25569; // Convert to Excel serial date
                          workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                        } else {
                          cell.t = "s"; // Text type if date parsing fails
                          workSheet[cellAddress].z = "@";
                        }
                      } else if (
                        typeof cell.v === "string" &&
                        /\$\d+(?:,\d{3})*(?:\.\d{1,2})?/.test(cell.v)
                      ) {
                        cell.t = "n"; // Numeric type for positive currency
                        cell.v = parseFloat(cell.v.replace(/[^\d.-]/g, ""));
                        workSheet[cellAddress].z = '"$"#,##0.00'; // Currency format with dollar sign
                      } else if (typeof cell.v === "string") {
                        var parsedDate = parseDateString(cell.v);
                        if (parsedDate) {
                          cell.t = "n"; // Numeric type if date parsing succeeds
                          cell.v =
                            (parsedDate.getTime() -
                              parsedDate.getTimezoneOffset() * 60000) /
                              86400000 +
                            25569; // Convert to Excel serial date
                          workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                        } else {
                          cell.t = "s"; // Text type if not a recognized format
                          workSheet[cellAddress].z = "@";
                        }
                      } else {
                        cell.t = "s"; // Default to text type if no other match
                        workSheet[cellAddress].z = "@";
                      }
                    }
                  }
                }
  
                // Append worksheet to workbook
                XLSX.utils.book_append_sheet(workBook, workSheet, "Expense data");
  
                // Set column width for all columns in the worksheet
                workSheet["!cols"] = [];
                for (var i = 0; i < aColumns.length; i++) {
                  workSheet["!cols"].push({ wch: 30 });
                }
  
                // Add an empty array to the end to maintain the data format
                XLSX.utils.sheet_add_aoa(workSheet, [[]], { origin: -1 });
  
                var sFilename = "Monthly Process Expense data.xlsx";
                XLSX.writeFile(workBook, sFilename);
              }
            }
          );
          // Collapse the tree table after export
          oTreeTable.collapseAll();
          return;
        },

        onChangeGroupID: function(oEvent){
          // Retrieve the process ID from the event parameters
        let groupid = oEvent.getParameters().selectedItems;
        let groupids = [];
        for (let i = 0; i < groupid.length; i++) {
          const process = groupid[i].getKey();
          groupids.push(process);
        }

        this.groupoutput = groupids.toString().split(',').join(',');
        
    //  this.byId("processid").setValue(this.processoutputvalue);
          
        },

        onChangeSource: function(oEvent){
          let that=this;
          if (oEvent.getParameters().selectedItem.getText() == "MANUAL") {
            that.BaseURL = that.URL + "/getgroupids?SOURCE=MANUAL"
          } else {
            that.BaseURL = that.URL + "/getgroupids?SOURCE=JOB_SCHEDULE"
          }
          
          BusyIndicator.show(0);
                // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
                setTimeout(function () {
                    // Hide Busy Indicator after the delay
                    BusyIndicator.hide();
                // Perform AJAX call to fetch monthly data
          jQuery.ajax({
                  type: "GET",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  async: false,
                  contentType: "application/json",
                  url: that.BaseURL,
                  dataType: "json",
                  success: function (data) {
                    data.data.map(element =>{
                      if(element.PROCESSING_MONTH){
                        let dat = element.PROCESSING_MONTH;
                        dat = dat.split("-")
                        dat = dat[0] + "/" + dat[1]
                    element.PROCESSING_MONTH = dat
                      }
                    })           
                    var oModelLoadGroup = new JSONModel(data);
                    oModelLoadGroup.setSizeLimit(9999999);
                    that.getView().setModel(oModelLoadGroup, "oModelLoadGroup");
                    // if (data.data.length > 0) {
                      that.byId("source").setValueState("None")
          that.byId("source").setValueStateText("");
                    // }
          
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                  },
                });
              });
        },

        onResetfilter: function () {
          let data = [];
          var oModelGetGroup = new JSONModel(data);
          this.getView().setModel(oModelGetGroup, "oModelGetGroup");
          var oModelLoadGroup = new JSONModel(data);
          this.getView().setModel(oModelLoadGroup, "oModelLoadGroup");
          let that=this;
          BusyIndicator.show(0);
                // Use setTimeout to simulate asynchronous behavior (for demonstration purposes)
                setTimeout(function () {
                    // Hide Busy Indicator after the delay
                    BusyIndicator.hide();
                // Perform AJAX call to fetch monthly data
          jQuery.ajax({
                  type: "GET",
                  headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
                  async: false,
                  contentType: "application/json",
                  url: that.URL + "/getgroupids",
                  dataType: "json",
                  success: function (data) {
                    const uniqueSources = [...new Set(data.data.map(item => item.SOURCE))];
                    var oModelLoadSource = new JSONModel(uniqueSources);
                    // var oModelLoadGroup = new JSONModel(data);
                    oModelLoadSource.setSizeLimit(9999999);
                    that.getView().setModel(oModelLoadSource, "oModelLoadSource");
                    that.byId("groupid").setSelectedKeys("");
          that.byId("groupid").setValueState("Warning")
          that.byId("groupid").setValueStateText("Please select the group to view below data");
          that.byId("source").setSelectedKey("");
          that.byId("source").setValueState("Warning")
          that.byId("source").setValueStateText("Please select the Source");
                  },
                  error: function (e) {
                    BusyIndicator.hide();
                    console.log("error", e);
                  },
                });
              });
          // Display a toast message indicating that filters have been reset
          sap.m.MessageToast.show("Filters Cleared");
        },

        onSearch: function(){
          let that=this;
          BusyIndicator.show(0);
          // Asynchronous function to fetch data
          setTimeout(function () {
            // Hide the busy indicator
            BusyIndicator.hide();
      jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              async: false,
              contentType: "application/json",
              url: that.URL + `/getapprovalmonpro?M.APPROVAL_STATUS=NOT_APPROVED&M.GROUP_ID=${that.groupoutput}`,
              dataType: "json",
              success: function (data) {
                // Loop through each group and its payouts
data.data.forEach(group => {
  
  group.PAYOUT.forEach(payout => {
    if (payout.COMMENTS) {
      payout.FurtherReview = true
  }
      payout.PAYOUT.forEach(innerPayout => {

          if (!innerPayout.PARTNER_ID) {
              innerPayout.PARTNER_ID = "CI";
          }
          if (!innerPayout.PARTNER_DESCRIPTION) {
              innerPayout.PARTNER_DESCRIPTION = "Carried Interest";
          }
        
      });
  });
});
              
                var oModelGetGroup = new JSONModel(data);
                oModelGetGroup.setSizeLimit(9999999);
                that.getView().setModel(oModelGetGroup, "oModelGetGroup");
                that.byId("footerbar").setVisible(true);
                that.byId("groupid").setValueState("None")
                that.byId("groupid").setValueStateText("")
              },
              error: function (e) {
                console.log("error", e);
              },
            });
          });
        },

        onChangeMethod: function (oEvent) {
          var oSelectedBox = oEvent.getParameters().selectedItem.getText();
          if (oSelectedBox == "Management Approval") {
            this.getView().byId("treeTable").setVisible(true);
            this.getView().byId("idIconTabBarStretchContent").setVisible(false);
            this.getView().byId("filterSource").setVisible(true);
            this.getView().byId("filterGroupid").setVisible(true);
          } else if (oSelectedBox == "Status Review") {
            // this.getView().byId("treeTable").setVisible(false);
            // this.getView().byId("idIconTabBarStretchContent").setVisible(true);
            // this.getView().byId("filterSource").setVisible(false);
            // this.getView().byId("filterGroupid").setVisible(false);
            // this.onInitial();
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteApproval");
            this.getView().byId("methodMonthlyJob").setSelectedKey("Status Review");
            this.getView().byId("methodMonthlyJob").setText("Status Review");
          }
        },
      
  });
});