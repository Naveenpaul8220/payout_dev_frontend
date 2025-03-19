sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/ui/core/BusyIndicator",
    'sap/ui/core/library',
    "sap/m/Dialog",
	"sap/m/Button",
	"sap/m/library",
	"sap/m/Text",
    "sap/ui/core/Fragment",
    "sap/f/library",
    "payoutdev/model/formatter"
], function (Controller, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, BusyIndicator, coreLibrary, Dialog, Button, mobileLibrary, Text, Fragment,fioriLibrary,formatter) {
    "use strict";
    
    return Controller.extend("payoutdev.controller.recalculation_process", {
        formatter:formatter,
        /**
 * Initializes the controller.
 *
 * @function
 * @public
 */
        onInit: function () {
             // Initialize wizard related variables
             this._oWizard = this.byId("CreateProductWizard");
             this._iSelectedStepIndex = 0;
             this._oSelectedStep = this._oWizard.getSteps()[this._iSelectedStepIndex];
            // Get the resource bundle for internationalization
            this.oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            // this.byId("GetReason").setSelectedKey("Effective Date Correction")
            var that = this;
              // Get the current date
              this.CurrentPage = 0;
              this.PageSize = 100; // Assuming each page contains 100 records
              this.getView().setModel(new JSONModel({
                  currentRange: "Showing 0"
              }), "oView");
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL;
            this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteRecalculationProcess");
            this.oRouter.attachMatched(this.onRouteMatched, this);
            that.onLoadworkreason();
              that.onLoadStatuslist();
              that.onLoadData();
            this.oStatusModel = new JSONModel({
				child1: false,
				child2: false,
				child3: false
			});
			this.getView().setModel(this.oStatusModel);
           },

           onRouteMatched: function(){
            let that = this;
            if (that.globalModel.recalnav==true) {
                that.globalModel.recalnav=false
            // Display confirmation dialog
            sap.m.MessageBox.show("These changes will cause a recalculation process, Do you wish to continue ?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                                that.onselectedReasons();
                                that.onLoadStatuslist();
                        that.onDialogNextButton();
                    }
                    if (oAction === sap.m.MessageBox.Action.NO) {
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + `/recalcenter`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        console.log("data", data);
                        that.onLoadStatuslist();
                    },
                    error: function (e) {
                        console.log("error", e);
                        
                    }
                });
            });
            }
                });
            } else {
                that.onLoadStatuslist()
            }
           },

           onfilter: function(){
           this.onLoadData(); 
    var oView = this.getView();
    var that = this;
    
    if (!that.pErrorLogPopover) {
        that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.recalculation_filter",
            controller: that
        }).then(function (oDialog) {

            oView.addDependent(oDialog);
            return oDialog;
        });
    }

    that.pErrorLogPopover.then(function (oDialog) {
        oDialog.open();
    });
           },

           onPayoutList : function (oEvent) {
            // this.onLoadData()
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();
    
            // create value help dialog
            if (!this._pValueHelpDialog) {
                this._pValueHelpDialog = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.recalculation_payoutidfilter",
                    controller: this
                }).then(function(oValueHelpDialog){
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }
    
            // open value help dialog
            this._pValueHelpDialog.then(function(oValueHelpDialog){
                oValueHelpDialog.open();
            });
        },

           onSearch: function(){
            this.byId("recalculation_payout_filter").destroy();
            this.pErrorLogPopover = undefined;
           },

           /**
 * Closes the filter dialog.
 *
 * @function
 * @private
 */
onCancelfilter: function () {
    this.byId("recalculation_payout_filter").destroy();
    this.pErrorLogPopover = undefined;
},

           handleWizardCancel: function(){
            // this.byId("GetReason").setSelectedKey("");
            // this.byId("GetReason").setValueState("Warning")
            // this.byId("GetReason").setValueStateText("Please select the Reason");
            // this.byId("active").setSelected(false);
            // this.byId("review").setSelected(false)
            this.byId("paidout").setSelected(false);
            this.byId("payoutid").setValue("");
            this.CurrentPage = 0;
            this.getView().getModel("oView").setProperty("/currentRange", "Showing 0");
            this.getView().byId("idBtnNextFetch").setEnabled(false);
            this.getView().byId("idBtnBackFetch").setEnabled(false);
            this.onLoadStatuslist();
            // let emptydata = [];
            // var oModelPayoutMonth = new JSONModel(emptydata);
			//  this.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
            //  this.byId("notepayout").setVisible(true);
           },

               /**
 * Handles the press event when a cell is clicked in the table.
 *
 * @function
 * @private
 * @param {sap.ui.base.Event} oEvent - The event object
 */
// onpresscellclick: function(oEvent){
//     // Check if any row is selected
//     if (oEvent.getSource().getSelectedIndices().length === 0) {
//         // If no row is selected, hide the "Next" button
//         this.getView().byId("next").setVisible(false);
//     } else {
//         // If at least one row is selected, show the "Next" button
//         this.getView().byId("next").setVisible(true);
//     }

// },

           onChangeReason: function(){
            this.byId("GetReason").setValueState("None");
            this.byId("GetReason").setValueStateText("");
           },

           onNextPage: function() {
            let that = this;
            this.CurrentPage += this.PageSize;
            // console.log("that.manual", that.manual);
            this.getView().byId("idBtnBackFetch").setEnabled(true);
            if (that.manual !== "Manual") {
                that.onLoadStatuslist()
            } else {
                that.onParentClicked()
             }
        },
        
        onBackPage: function() {
            let that = this;
            if (this.CurrentPage >= this.PageSize) {
                this.CurrentPage -= this.PageSize;
                // this.fetchData();
                // if (that.selectall == "All") {
                //     that.onParentClickedAll()
                // } else {
                    that.onParentClicked()
                // }
            }
            if (this.CurrentPage < this.PageSize) {
                this.getView().byId("idBtnBackFetch").setEnabled(false);
            }
        },

        //    onParentClickedAll: function(oEvent){
        //     // var bSelected = oEvent.getParameter("selected");
        //     let bSelected = this.byId("selectall").getSelected();
        //     console.log("selectall", bSelected);
		// 	this.oStatusModel.setData({ child1: bSelected, child2: bSelected, child3: bSelected });
        //     if (bSelected == true) {
        //         var that = this;
        //         that.selectall = "All"
                
        //     BusyIndicator.show(0);
        //     setTimeout(function () {
        //         BusyIndicator.hide();
        //         // Perform AJAX request to retrieve payout status data
        //         $.ajax({
        //             url: that.URL + `/recaldisplay?status='paid out','Active'&page=${that.CurrentPage}`,
        //             type: 'GET',
        //             headers: {
        //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //             },
        //             dataType: "json",
        //             async: false,
        //             contentType: 'application/json',
        //             success: function (data) {
        //                 // Update the global model with the retrieved data
        //                 var oModelPayoutMonth = new JSONModel(data);
        //                 oModelPayoutMonth.setSizeLimit(500)
		// 	 that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
        //      if (data.data.length < 100) {
        //         that.getView().byId("idBtnNextFetch").setEnabled(false);
        //     } else {
        //         that.getView().byId("idBtnNextFetch").setEnabled(true);
        //     }

        //     var startRecord = that.CurrentPage + 1;
        //     var endRecord = that.CurrentPage + data.data.length;
        //     that.getView().getModel("oView").setProperty("/currentRange", "Showing " + startRecord + " to " + endRecord);

        //                 // Refresh the "oModel" in the view
        //                 that.getView().getModel("oModel").refresh();
        //             },
        //             error: function (e) {
        //             }
        //         });
        //     });
        //     }
        //    },

           onParentClicked: function (oEvent) {
            // let active = this.byId("active").getSelected();
            // let review = this.byId("review").getSelected()
            let paidout = this.byId("paidout").getSelected();
            var that = this;
            that.manual = "Manual"
            // if (active == true){
            //     let active = this.byId("active").getText();
            //     this.StatusURL = that.URL + `/recaldisplay?status='Active'&page=${this.CurrentPage}`
            // } else {
            //     this.CurrentPage = 0
            //     this.StatusURL = that.URL + `/recaldisplay?status='paid out'&page=${this.CurrentPage}`
            //     this.getView().byId("idBtnBackFetch").setEnabled(false);
            // }
            if (paidout == true){
                let paidout = this.byId("paidout").getText();
                this.StatusURL = that.URL + `/recaldisplay?status='Active','Review Pending','paid out'&page=${this.CurrentPage}`
                // console.log("paid", paidout)
                // this.paidout = paidout
            } else if(paidout == undefined) {
                
 this.CurrentPage = 0
                this.StatusURL = that.URL + `/recaldisplay?status='Active','Review Pending'&page=${this.CurrentPage}`
                this.getView().byId("idBtnBackFetch").setEnabled(false);
            } else if(paidout == false)
            {
               this.StatusURL = that.URL + `/recaldisplay?status='Active','Review Pending'&page=${this.CurrentPage}`
            }

            // if(paidout && active == true){
            //     this.StatusURL = that.URL + `/recaldisplay?status='paid out','Active'&page=${this.CurrentPage}`
            // }
            // if (review == true){
            //     let review = this.byId("review").getText();
            //     that.URL + "/recaldisplay?status='paid out','Active'&page=100"
            // }
          
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.StatusURL,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        data.data.map(element =>{
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }
    
                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                        })
                        // Update the global model with the retrieved data
                        var oModelPayoutMonth = new JSONModel(data);
                        oModelPayoutMonth.setSizeLimit(500)
			 that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
if (data.data.length < 100) {
                that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
                that.getView().byId("idBtnNextFetch").setEnabled(true);
            }
            var count = that.byId("idProcessTablePayout").getBinding("rows").getLength()
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that.getView().getModel("oView").setProperty("/currentRange", "Showing " + startRecord + " to " + endRecord + " / " + data.count);
            // that.byId("noitems").setText(`Total count: ${data.count}`)
            // if (data.data.length === 0) {
            //     that.byId("notepayout").setVisible(true);
            // } else {
            //     that.byId("notepayout").setVisible(false);
            // }
                        // Refresh the "oModel" in the view
                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                    }
                });
            }); 

		},

        onLoadStatuslist: function(){
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + `/recaldisplay?status='Active','Review Pending'&page=` + that.CurrentPage,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    contentType: 'application/json',
                    success: function (data) {
                        data.data.map(element =>{
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }
    
                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                        })
                        // Update the global model with the retrieved data
                        var oModelPayoutMonth = new JSONModel(data);
                        oModelPayoutMonth.setSizeLimit(500)
			 that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
             if (data.data.length < 100) {
                that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
                that.getView().byId("idBtnNextFetch").setEnabled(true);
            }
            var count = that.byId("idProcessTablePayout").getBinding("rows").getLength()
              var startRecord = that.CurrentPage + 1;
             var endRecord = that.CurrentPage + data.data.length;
             that.getView().getModel("oView").setProperty("/currentRange", "Showing " + startRecord + " to " + endRecord + " / " + data.count);
            //  that.byId("noitems").setText(`Total count: ${data.count}`)
                        // Refresh the "oModel" in the view
                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                    }
                });
            });
        },

        //    onPressStatus: function(oEvent){
        //     let status = this.byId("statusid").getSelectedIndex();
        //     console.log("status", status);

        //    },

           onLoadworkreason: function () {
            var that = this;
            // BusyIndicator.show(0);
            // setTimeout(function () {
            //     BusyIndicator.hide();
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + "/recalreasonsdisplay",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: true,
                    contentType: 'application/json',
                    success: function (data) {
                        // Update the global model with the retrieved data
                        var oModelGetReason = new JSONModel(data);
                        oModelGetReason.setSizeLimit(500)
			 that.getView().setModel(oModelGetReason, "oModelGetReason");

                        // Refresh the "oModel" in the view
                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                    }
                });
            // });
        },

        onLoadrecalfinish: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                if (that.globalModel.cancelflag === "true") {
                    let inpurl = ""
                    if (that.reason == "Provision Group Correction") {
                        inpurl= that.URL + `/deleterecal?PAYOUT_ID=${that.payoutids}&METHOD=equity_change&s4_stat=PROVISION`
                    } else {
                        inpurl= that.URL + `/deleterecal?PAYOUT_ID=${that.payoutids}&METHOD=equity_change&s4_stat=${that.state}`
                    }
                    // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: inpurl,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: true,
                    contentType: 'application/json',
                    success: function (data) {
                        that.onLoadStatuslist();
                        let cancelrecal= [{
                            "CREATED_BY":that.globalModel.userinfoo,
                          "REQUEST_MODE":"DELETE",
                          "DESCRIPTION":`Recalculation process has been cancelled for Payout ID ${that.payoutids} and Reason ${that.reason} for effective date change`,
                          "OLD_VALUE":"N/A",
                          "NEW_VALUE":"N/A"
                          }
                          ]
                          
                          $.ajax({
                          url: that.URL + "/postAuditLogs",
                          type: 'POST',
                          headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                          },
                          contentType: 'application/json; charset=utf-8',
                          dataType: 'json',
                          data: JSON.stringify(cancelrecal),
                          success: function (response) {
                          //  console.log("response", response);
                          
                          },
                          error: function (e) {
                          // console.log("e", e);
                          console.log("e.res", e.responseText);
                          }
                          });
                    },
                    error: function (e) {
                        MessageBox.error(e.responseText);
                    }
                });
                } else {
                // Perform AJAX request to retrieve payout status data
                $.ajax({
                    url: that.URL + `/deleterecal?s4_stat=${that.state}`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: true,
                    contentType: 'application/json',
                    success: function (data) {
                        that.onLoadStatuslist();
                        let cancelrecal= [{
                            "CREATED_BY":that.globalModel.userinfoo,
                          "REQUEST_MODE":"DELETE",
                          "DESCRIPTION":`Recalculation process has been cancelled for Payout ID ${that.payoutids} and Reason ${that.reason}`,
                          "OLD_VALUE":"N/A",
                          "NEW_VALUE":"N/A"
                          }
                          ]
                          
                          $.ajax({
                          url: that.URL + "/postAuditLogs",
                          type: 'POST',
                          headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                          },
                          contentType: 'application/json; charset=utf-8',
                          dataType: 'json',
                          data: JSON.stringify(cancelrecal),
                          success: function (response) {
                          //  console.log("response", response);
                          },
                          error: function (e) {
                          // console.log("e", e);
                          console.log("e.res", e.responseText);
                          }
                          });
                    },
                    error: function (e) {
                        MessageBox.error(e.responseText);
                    }
                });
            }
            });
        },

        onLoadData: function () {
            let that = this;
            BusyIndicator.show(0)
            // Perform AJAX call to fetch monthly data
            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              async: true,
              contentType: "application/json",
              url: that.URL + "/processfilternew",
              dataType: "json",
              success: function (data) {
               BusyIndicator.hide();
             // Filter only the "R-" prefixed PROCESS_IDs
const rData = data.process.filter(item => item.PROCESS_ID.startsWith("R-"));

// Increment the numeric part of the "R-" data by 1
if (rData.length != 0) {
    // Extract the numeric part and find the maximum
const maxRProcessId = Math.max(...rData.map(item => parseInt(item.PROCESS_ID.replace("R-", ""), 10)));
  // Increment the max value by 1
const newRProcessId = `R-${maxRProcessId + 1}`;
//   that.globalModel.RecalAuto = newRProcessId
that.byId("idprocessID").setValue(newRProcessId);
} else {
//   console.log("No R- prefixed PROCESS_ID found.");
that.byId("idprocessID").setValue(`R-100000`);
}
    const renamedResponse = {
      ...data, // Spread the original object properties
      PAYOUT_ID: data.payout, // Add new property with the data from 'revenue'
    };
    delete renamedResponse.payout; // Remove the old 'revenue' property
    data.payout.sort((a, b) => b.PAYOUT_ID - a.PAYOUT_ID);
                var oModelPayoutfilter = new JSONModel(renamedResponse);
                oModelPayoutfilter.setSizeLimit(9999999);
                that.getView().setModel(oModelPayoutfilter, "oModelPayoutfilter");
                // console.log("oModelPayoutfilter", oModelPayoutfilter);
              },
              error: function (e) {
                BusyIndicator.hide();
                console.log("error", e);
              },
            });
          },

          _handleValueHelpClose : function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            if (oSelectedItem) {
                var productInput = this.byId(this._sInputId);
                productInput.setValue(oSelectedItem.getTitle());
            }
            oEvent.getSource().getBinding("items").filter([]);
        },
      
        _handleValueHelpSearchPayoutID : function (oEvent) {
            var sValue = oEvent.getParameter("value");
      var oFilter = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue);
      
      oEvent.getSource().getBinding("items").filter(oFilter, true);
      
        },

        onselectpayoutid: function(oEvent){
            let that = this;
            var sValue = oEvent.getParameters().selectedItem.getTitle();
this.byId("payoutid").setValue(sValue);
BusyIndicator.show(0);
setTimeout(function () {
    BusyIndicator.hide();
$.ajax({
    url: that.URL + `/recaldisplay?status='review pending','active','paid out'&PAYOUT_ID=${sValue}`,
    type: 'GET',
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    dataType: "json",
    async: false,
    contentType: 'application/json',
    success: function (data) {
        data.data.map(element =>{
            if (element.BEGIN_DATE) {
                var date = element.BEGIN_DATE.toString();
                var dataArray = date.split('-');
                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                element.BEGIN_DATE_FORMAT = format.toString();
            } else {
                element.BEGIN_DATE_FORMAT = '';
            }

            if (element.END_DATE) {
                var date = element.END_DATE.toString();
                var dataArray = date.split('-');
                var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                element.END_DATE_FORMAT = format.toString();
            } else {
                element.END_DATE_FORMAT = '';
            }
        })
        // Update the global model with the retrieved data
        var oModelPayoutMonth = new JSONModel(data);
			 that.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
             var count = that.byId("idProcessTablePayout").getBinding("rows").getLength()
               var startRecord = that.CurrentPage + 1;
               var endRecord = that.CurrentPage + data.data.length;
              that.getView().getModel("oView").setProperty("/currentRange", "Showing " + startRecord + " to " + endRecord + "/" + data.count);
            //   that.byId("noitems").setText(`Total count: ${data.count}`)
        // Refresh the "oModel" in the view
        that.getView().getModel("oModel").refresh();
    },
    error: function (e) {
    }
});
});
        },

        /**
       * Collapses all nodes in the tree table.
       *
       * @function
       * @private
       */
      onCollapseAll: function () {
        // Retrieve the tree table component by its ID
        var oTreeTable = this.byId("idProcessTablePayout");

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
        var oTreeTable = this.byId("idProcessTablePayout");

        // Expand the tree table to the first level
        oTreeTable.expandToLevel(1);
      },

      onPressEdit: function(){
        
        // Get selected payout IDs
        var oTable = this.byId("idProcessTablePayout");
        var aItems = oTable.getSelectedIndices();
       //  console.log("aItems", aItems);
        if (aItems.length > 0) {
        var oTableContext = oTable.getContextByIndex(aItems[0]).getProperty();
       //  console.log("oTableContext", oTableContext);
        var payoutids = oTableContext.PAYOUT_ID;
        var ccode = oTableContext.COMPANY_CODE;
        let venture = oTableContext.EXPENSE_VENTURE;
        this.globalModel.VentureProvison = venture;
        var BeginDate = oTableContext.BEGIN_DATE_FORMAT;
        var endate = oTableContext.END_DATE_FORMAT;
      this.payoutids=payoutids;
      var oView = this.getView();
            var that = this;
            that.globalModel.month = "";
        // Display confirmation dialog
sap.m.MessageBox.show("Would you like to edit the Effective Date ?",
    sap.m.MessageBox.Icon.QUESTION,
    "Confirmation",
    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
    function (oAction) {
        if (oAction === sap.m.MessageBox.Action.YES) {
            that.reason = "Effective Date Correction";
            that.globalModel.reason = that.reason;
            
            if (!that.pErrorLogPopover) {
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.recalculation_effectivedate",
                    controller: that
                }).then(function (oDialog) {
                    that.byId("effecbegindate").setValue(BeginDate);
                    that.byId("effeenddate").setValue(endate);
                    that.byId("effpayout").setValue(payoutids);
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
        
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        } else if (oAction === sap.m.MessageBox.Action.NO){
            that.reason = "Provision Group Correction";
            that.globalModel.reason = that.reason;
            // Make an AJAX request to fetch cost center data for the specified payout ID
$.ajax({
    url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutids + "%27",
    type: 'GET',
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    dataType: "json",
    success: function (data) {
        // Update the global model with the fetched cost center data
        that.globalModel.LoadCostCenterViewSummaryList_btp = data.data.filter(o => (o.EXPENSE_COST_CENTER));
        that.globalModel.LoadCostCenterViewSummaryList_btp_revenue = data.data.filter(o => (o.REVENUE_COST_CENTER));
        that.globalModel.LoadCostCenterViewSummaryList_btp_WBS = data.data.filter(o => (o.EXPENSE_COST_CENTER));
    },
    error: function (e) {
        console.log("error", e);
    }
});

jQuery.ajax({
    type: "GET",
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    contentType: "application/json",
    url: that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutids}`,
    dataType: "json",
    async: true,
    success: function (data) {
// Format date fields in the fetched data
data.data.forEach(element => {
if (element.BEGIN_DATE) {
var date = element.BEGIN_DATE.toString();
var dataArray = date.split('-');
var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
element.BEGIN_DATE_FORMAT = format.toString();
} else {
element.BEGIN_DATE_FORMAT = '';
}

if (element.END_DATE) {
var date = element.END_DATE.toString();
var dataArray = date.split('-');
var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
element.END_DATE_FORMAT = format.toString();
} else {
element.END_DATE_FORMAT = '';
}

if (element.CREATED_DATE) {
var date = element.CREATED_DATE.toString();
var dataArray = date.split('');
var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
element.CREATED_DATE_FORMAT = format.toString();
} else {
element.CREATED_DATE_FORMAT = '';
}
if (element.UPDATED_DATE) {
var date = element.UPDATED_DATE.toString();
var dataArray = date.split('');
var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
element.UPDATED_DATE_FORMAT = format.toString();
} else {
element.UPDATED_DATE_FORMAT = '';
}
});

// // Access the data directly from oModelPayout
 var payoutData = data.data[0];
// Create an object with additional payout details
that.summarydata = {
    payoutID: payoutData.PAYOUT_ID,
    venture: payoutData.EXPENSE_VENTURE,
    expventure: payoutData.EXPENSE_VENTURE,
    revenueventure: payoutData.REVENUE_VENTURE,
    expventurename: payoutData.EXPENSE_VENTURE_DESCRIPTION,
    revenueventurename: payoutData.REVENUE_VENTURE_DESCRIPTION,
    companyCode: payoutData.COMPANY_CODE,
    companyCodename: payoutData.COMPANY_CODE_DESCRIPTION,
    status: payoutData.STATUS,
    payoutType: payoutData.PAYOUT_TYPE,
    bdate: payoutData.BEGIN_DATE_FORMAT,
    edate: payoutData.END_DATE_FORMAT,
    comments: payoutData.COMMENTS
};
// Update global model with additional payout details
that.globalModel.payoutviewsummary = that.summarydata;
// that.getView().getModel("oModel").refresh();
    },
    error:function(e){
console.log("error", e);
    }
})

// jQuery.ajax({
//     type: "GET",
//     headers: {
//         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
//     },
//     contentType: "application/json",
//     url: that.URL + `/provisioncall?PAYOUT_ID=${payoutids}`,
//     dataType: "json",
//     async: true,
//     success: function (data) {
// console.log("data", data);

//     },
//     error:function(e){
// console.log("error", e);
//     }
// })


// Fetch JOA details
BusyIndicator.show(0);
setTimeout(function () {
    BusyIndicator.hide();

    jQuery.ajax({
        type: "GET",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        url: that.URL + `/additional_fields_filter?PAYOUT_ID=${payoutids}`,
        dataType: "json",
        async: false,
        success: function (data) {
            that.globalModel.additionalfields = data.data[0];
        },
        error: function (e) {
        },
    });

});
// Display confirmation dialog
sap.m.MessageBox.show("These changes will cause a recalculation process for the Provision Group selection for all periods. This will require updating the Provision Group data. Do you wish to continue ?",
    sap.m.MessageBox.Icon.QUESTION,
    "Confirmation",
    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
    function (oAction) {
        if (oAction === sap.m.MessageBox.Action.YES) {
            let responsedata = {
                "PAYOUT_ID": payoutids
            }
        
          
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        BusyIndicator.show(0);
                        setTimeout(function() {
                            BusyIndicator.hide();
                            $.ajax({
                                url: that.URL + "/recalfirstproc",
                                type: 'POST',
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                async: false,
                                contentType: 'application/json; charset=utf-8',
                                dataType: 'json',
                                data: JSON.stringify(responsedata),
                                success: function(response) {
                                    console.log("response", response);
                                    
                                BusyIndicator.show(0);
                                            setTimeout(function() {
                                                BusyIndicator.hide();
                                                $.ajax({
                                                    url: that.URL + `/provisiondateupdate?PAYOUT_ID=${payoutids}`,
                                                    type: 'GET',
                                                    headers: {
                                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                                    },
                                                    async: false,
                                                    contentType: 'application/json; charset=utf-8',
                                                    dataType: 'json',
                                                    success: function(responsedate) {
                                                        console.log("responsedate", responsedate);
                                                        
                                                    that.globalModel.PayoutProvison=payoutids;
            // If available, navigate to the specified route with the payout ID as a parameter
            var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
            oRouter.navTo("RouteWBSProvisionPage", {
                payoutid: payoutids,
                recal: true
            });
                                                    },
                                                    error: function(e) {
                                                        // console.log("e.res", e.responseText);
                                                        MessageBox.error(e.responseText)
                                                    }
                                                });
        
                                                //provision end
                                            });	
                                },
                                error: function(e) {
                                    // console.log("e", e);
                                    console.log("e.res", e.responseText);
                                }
                            });
                        });
                    }
        
                   
        }});
        }
    });
} else {
    MessageBox.warning("Please select the Payout ID")
}
      },
      onPressEdit1: function(){
        // let reason = this.byId("GetReason").getSelectedKey();
        // this.reason = reason;
         // Get selected payout IDs
         var oTable = this.byId("idProcessTablePayout");
         var aItems = oTable.getSelectedIndices();
        //  console.log("aItems", aItems);
         if (reason && aItems.length > 0) {
         var oTableContext = oTable.getContextByIndex(aItems[0]).getProperty();
        //  console.log("oTableContext", oTableContext);
         var payoutids = oTableContext.PAYOUT_ID;
         var ccode = oTableContext.COMPANY_CODE;
         let venture = oTableContext.EXPENSE_VENTURE;
         var BeginDate = oTableContext.BEGIN_DATE_FORMAT;
         var endate = oTableContext.END_DATE_FORMAT;
       this.payoutids=payoutids;
        var oView = this.getView();
    var that = this;
    
    if (reason == "Effective Date Correction") {
    if (!that.pErrorLogPopover) {
        that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.recalculation_effectivedate",
            controller: that
        }).then(function (oDialog) {
            that.byId("effecbegindate").setValue(BeginDate);
            that.byId("effeenddate").setValue(endate);
            that.byId("effpayout").setValue(payoutids);
            oView.addDependent(oDialog);
            return oDialog;
        });
    }

    that.pErrorLogPopover.then(function (oDialog) {
        oDialog.open();
    });
} else if (reason == "Provision Group Correction") {
// Make an AJAX request to fetch cost center data for the specified payout ID
$.ajax({
    url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutids + "%27",
    type: 'GET',
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    dataType: "json",
    success: function (data) {
        // Update the global model with the fetched cost center data
        that.globalModel.LoadCostCenterViewSummaryList_btp = data.data.filter(o => (o.EXPENSE_COST_CENTER));
        that.globalModel.LoadCostCenterViewSummaryList_btp_revenue = data.data.filter(o => (o.REVENUE_COST_CENTER));
        that.globalModel.LoadCostCenterViewSummaryList_btp_WBS = data.data.filter(o => (o.EXPENSE_COST_CENTER));
    },
    error: function (e) {
        console.log("error", e);
    }
});

jQuery.ajax({
    type: "GET",
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    contentType: "application/json",
    url: that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutids}`,
    dataType: "json",
    async: true,
    success: function (data) {
// Format date fields in the fetched data
data.data.forEach(element => {
if (element.BEGIN_DATE) {
var date = element.BEGIN_DATE.toString();
var dataArray = date.split('-');
var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
element.BEGIN_DATE_FORMAT = format.toString();
} else {
element.BEGIN_DATE_FORMAT = '';
}

if (element.END_DATE) {
var date = element.END_DATE.toString();
var dataArray = date.split('-');
var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
element.END_DATE_FORMAT = format.toString();
} else {
element.END_DATE_FORMAT = '';
}

if (element.CREATED_DATE) {
var date = element.CREATED_DATE.toString();
var dataArray = date.split('');
var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
element.CREATED_DATE_FORMAT = format.toString();
} else {
element.CREATED_DATE_FORMAT = '';
}
if (element.UPDATED_DATE) {
var date = element.UPDATED_DATE.toString();
var dataArray = date.split('');
var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
element.UPDATED_DATE_FORMAT = format.toString();
} else {
element.UPDATED_DATE_FORMAT = '';
}
});

// // Access the data directly from oModelPayout
 var payoutData = data.data[0];
// Create an object with additional payout details
that.summarydata = {
    payoutID: payoutData.PAYOUT_ID,
    venture: payoutData.EXPENSE_VENTURE,
    expventure: payoutData.EXPENSE_VENTURE,
    revenueventure: payoutData.REVENUE_VENTURE,
    expventurename: payoutData.EXPENSE_VENTURE_DESCRIPTION,
    revenueventurename: payoutData.REVENUE_VENTURE_DESCRIPTION,
    companyCode: payoutData.COMPANY_CODE,
    companyCodename: payoutData.COMPANY_CODE_DESCRIPTION,
    status: payoutData.STATUS,
    payoutType: payoutData.PAYOUT_TYPE,
    bdate: payoutData.BEGIN_DATE_FORMAT,
    edate: payoutData.END_DATE_FORMAT,
    comments: payoutData.COMMENTS
};
// Update global model with additional payout details
that.globalModel.payoutviewsummary = that.summarydata;
// that.getView().getModel("oModel").refresh();
    },
    error:function(e){
console.log("error", e);
    }
})


// Fetch JOA details
BusyIndicator.show(0);
setTimeout(function () {
    BusyIndicator.hide();

    jQuery.ajax({
        type: "GET",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        url: that.URL + `/additional_fields_filter?PAYOUT_ID=${payoutids}`,
        dataType: "json",
        async: false,
        success: function (data) {
            that.globalModel.additionalfields = data.data[0];
        },
        error: function (e) {
        },
    });

});
// Display confirmation dialog
sap.m.MessageBox.show("These changes will cause a recalculation process for the Provision Group selection for all periods. This will require updating the Provision Group data. Do you wish to continue ?",
    sap.m.MessageBox.Icon.QUESTION,
    "Confirmation",
    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
    function (oAction) {
        if (oAction === sap.m.MessageBox.Action.YES) {
// that.globalModel.payoutviewsummary.payoutID=payoutids;
// that.globalModel.payoutviewsummary.companyCode=ccode;
// that.globalModel.payoutviewsummary.venture=venture;
that.globalModel.PayoutProvison=payoutids;
// that.globalModel.payoutviewsummary.bdate=BeginDate;
// that.globalModel.payoutviewsummary.edate=endate;
    // If available, navigate to the specified route with the payout ID as a parameter
    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
    oRouter.navTo("RouteWBSProvisionPage", {
        payoutid: payoutids,
        recal: true
    });
        }});
}} else {
       MessageBox.warning("Please select the Reason and Payout ID")
}
},

      onSaveEffectiveDate: function(){
        let that =this;
        let payoutID = that.byId("effpayout").getValue();
        let begindate = that.byId("effecbegindate").getValue();
        let datearrayBdate = begindate.split("-")
        begindate = datearrayBdate[2] + "-" + datearrayBdate[0] + "-" + datearrayBdate[1]
        let maxbegindate = datearrayBdate[2] + "-" + datearrayBdate[0]
        let enddate = that.byId("effeenddate").getValue();
        let datearray = enddate.split("-")
        enddate = datearray[2] + "-" + datearray[0] + "-" + datearray[1]

            let formData = {
                requestBody: {
                    BEGIN_DATE: begindate,
                    END_DATE: enddate,
                    UPDATED_BY: that.globalModel.userinfoo
                }
            };

            let responsedata = {
                "PAYOUT_ID": payoutID
            }
            
            // Display confirmation dialog
            sap.m.MessageBox.show("These changes will cause a recalculation process for the specified periods. Do you wish to continue ?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        BusyIndicator.show(0);
                        setTimeout(function () {
                            BusyIndicator.hide();
                        $.ajax({
                            url: that.URL + "/recalfirstproc",
                            type: 'POST',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            async: false,
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(responsedata),
                            success: function (response) {
                                // console.log("response", response);
                            
                        // Perform AJAX call to update payout details
                        $.ajax({
                            url: that.URL + "/postupdate?PAYOUT_ID=" + payoutID,
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
        $.ajax({
            url: that.URL + `/provisiondateupdate?PAYOUT_ID=${payoutID}`,
            type: 'GET',
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            async: false,
            contentType: 'application/json; charset=utf-8',
            dataType: 'json',
            success: function (response) {
                that.state = response.data[0].S4_STAT;
                that.globalModel.provisionstate = response.data[0].S4_STAT;
                if (that.state == "LESSER") {
                    MessageBox.error("The selected begin date falls outside the valid equity group range. Please review the effective dates in SAP and adjust accordingly.", {
                        title: "Error", 
                        actions: sap.m.MessageBox.Action.CLOSE,
                        onClose (){
                            jQuery.ajax({
                                type: "GET",
                                headers: {
                                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                                },
                                contentType: "application/json",
                                url: that.URL + `/recals4`,
                                dataType: "json",
                                async: false,
                                success: function (data) {
                                    that.onLoadStatuslist();
                                    //   Destroy the edit dialog
                                    that.byId("recalculation_effectivedate").destroy();
                                    that.pErrorLogPopover = undefined;
                                },
                                error: function (e) {
                                    console.log("e.res", e.responseText);
                                }
                            });
                        },
                        
                    });
                    
                } else {
                    let mindate = maxbegindate.split("-")
                    mindate = mindate[0];
                // Make an AJAX GET request to retrieve provision group data.
                $.ajax({
                    url: that.URL + `/getrecalegdaterange?PAYOUT_ID=${payoutID}`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    async: false,
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    success: function (response) {
                    that.maxdata = response.data[0].MAX_MONTH
                    let maxdate = that.maxdata.split("-");
                    maxdate=maxdate[0]
// if (maxbegindate > that.maxdata) {
if (maxdate < mindate) {
    that.maxdata = [maxbegindate, maxbegindate];
} else if (maxdate > mindate){
that.maxdata = [maxbegindate, that.maxdata]
} else if (maxdate == mindate){
    that.maxdata = [maxbegindate, that.maxdata]
    
}
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/provisiondisplay?PAYOUT_ID=${payoutID}`,
                dataType: "json",
                success: function (data) {
                    let outputdata = data.data
                    if (outputdata.length > 0) {
                        let carriedintrest = outputdata[0].CARRIED_INTERST;
                    if (carriedintrest == 0) {
                        let egvalidate = {
                            payoutids: [payoutID.toString()],
                            startmon: "",
                            endmon: that.maxdata,
                          };
                          
                        jQuery.ajax({
                            type: "POST",
                            headers: {
                              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                            },
                            contentType: "application/json",
                            url: that.URL + `/egvalidationnewrecal`,
                            data: JSON.stringify(egvalidate),
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                if (data.data.length > 0) {
                                    that.showGroupedTableInDialog(data);
                                  } else {
                                    that.onLoadAPIs(payoutID)
                                    
                                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                      oRouter.navTo("RouteWBSProvisionPage", {
                        payoutid: payoutID,
                        recal: true,
                      });
                                  }
                                  //   Destroy the edit dialog
                                    that.byId("recalculation_effectivedate").destroy();
                                    that.pErrorLogPopover = undefined;
                               
                            },
                            error: function (e) {
                                console.log("e.res", e.responseText);
                            }
                        });
                    } else {
                        //  that.onselectedReasons();
                        //         that.onLoadStatuslist();
                        //                 //   Destroy the edit dialog
                        //                   that.byId("recalculation_effectivedate").destroy();
                        //                   that.pErrorLogPopover = undefined;
                        //                   that.onDialogNextButton();
                        that.onLoadAPIs(payoutID)
                        var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                      oRouter.navTo("RouteWBSProvisionPage", {
                        payoutid: payoutID,
                        recal: true,
                      });

                      //   Destroy the edit dialog
                                          that.byId("recalculation_effectivedate").destroy();
                                          that.pErrorLogPopover = undefined;
                        
                    }
                    } else {
                        let egvalidate = {
                            payoutids: [payoutID.toString()],
                            startmon: "",
                            endmon: that.maxdata,
                          };
                          
                        jQuery.ajax({
                            type: "POST",
                            headers: {
                              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                            },
                            contentType: "application/json",
                            url: that.URL + `/egvalidationnewrecal`,
                            data: JSON.stringify(egvalidate),
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                if (data.data.length > 0) {
                                    that.showGroupedTableInDialog(data);
                                  } else {
                                    that.onLoadAPIs(payoutID)
                                    
                                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                      oRouter.navTo("RouteWBSProvisionPage", {
                        payoutid: payoutID,
                        recal: true,
                      });
                                  }
                                  //   Destroy the edit dialog
                                    that.byId("recalculation_effectivedate").destroy();
                                    that.pErrorLogPopover = undefined;
                               
                            },
                            error: function (e) {
                                console.log("e.res", e.responseText);
                            }
                        });
                    }

                },
                error: function (e) {
                    console.log("error", e);
                    
                }
            });
        },
        error: function(e){
console.log("error", e);

        }
    });
                
}  
            },
            error: function (e) {
                // console.log("e.res", e.responseText);
                MessageBox.error(e.responseText)
            }
        });
    
        //provision end
    });
                        
                            },

                            // end success
                            error: function (e) {
                                console.log("error", e);
                            }
                        });
                    },
                    error: function (e) {
                        // console.log("e", e);
                        console.log("e.res", e.responseText);
                    }
                });
            });    
                    }
                    
                });
      },

      showGroupedTableInDialog(data) {
        let that = this;

        // Create the table
        var table = new sap.m.Table({
          columns: [
            new sap.m.Column({
              header: new sap.m.Title({ text: "Equity Group Details" }),
            }),
          ],
        });

        // Add rows for each element in the data array
        data.data.forEach((item) => {
          table.addItem(
            new sap.m.ColumnListItem({
              cells: [
                new sap.m.Link({
                  text: item,
                  wrapping:true,
                  press: function (oEvent) {
                    // Extract Payout ID and Equity Group from the text
                    const payoutMatch = item.match(/Payout Id (\d+)/);
                    const equityMatch = item.match(/Equity Group ([\w\d]+)/);

                    const payoutID = payoutMatch ? payoutMatch[1] : null;
                    const equityGroup = equityMatch ? equityMatch[1] : null;

                    if (payoutID && equityGroup) {
                        that.onLoadAPIs(payoutID)
                      dialog.close();
                      that.globalModel.PayoutProvison = payoutID;
                      that.globalModel.equityGroup = equityGroup;
                      var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                      oRouter.navTo("RouteWBSProvisionPage", {
                        payoutid: payoutID,
                        recal: true,
                      });
                    } else {
                      console.error(
                        "Failed to extract Payout ID or Equity Group."
                      );
                    }
                  },
                }),
              ],
            })
          );
        });
        // Create the dialog
        var dialog = new sap.m.Dialog({
          // title: "",
          contentWidth: "50%",
          contentHeight: "400px",
          resizable: true,
          draggable: true,
          content: [table],
          // beginButton: new sap.m.Button({
          //   text: "OK",
          //   press: function () {
          //     dialog.close();
          //   },
          // }),
        //   endButton: new sap.m.Button({
        //     text: "Cancel",
        //     press: function () {
        //          // Perform AJAX request to retrieve payout status data
        //          $.ajax({
        //             url: that.URL + `/deleterecal?s4_stat=${that.state}`,
        //             type: 'GET',
        //             headers: {
        //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //             },
        //             dataType: "json",
        //             async: true,
        //             contentType: 'application/json',
        //             success: function (data) {
        //                 that.onLoadStatuslist();
        //                 dialog.close();
        //                 let cancelrecal= [{
        //                     "CREATED_BY":that.globalModel.userinfoo,
        //                   "REQUEST_MODE":"DELETE",
        //                   "DESCRIPTION":`Recalculation process has been cancelled for Payout ID ${that.payoutids} and Reason ${that.reason}`,
        //                   "OLD_VALUE":"N/A",
        //                   "NEW_VALUE":"N/A"
        //                   }
        //                   ]
                          
        //                   $.ajax({
        //                   url: that.URL + "/postAuditLogs",
        //                   type: 'POST',
        //                   headers: {
        //                   auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                   },
        //                   contentType: 'application/json; charset=utf-8',
        //                   dataType: 'json',
        //                   data: JSON.stringify(cancelrecal),
        //                   success: function (response) {
        //                   //  console.log("response", response);
        //                   },
        //                   error: function (e) {
        //                   // console.log("e", e);
        //                   console.log("e.res", e.responseText);
        //                   }
        //                   });
        //             },
        //             error: function (e) {
        //                 MessageBox.error(e.responseText);
        //             }
        //         });
        //     },
        //   }),
        });

        // Open the dialog
        dialog.open();
      },

      onLoadAPIs: function(payoutID){
        let that = this;
        // Perform further actions with payoutID and equityGroup
                      $.ajax({
                        url: that.URL + `/costdisplay?PAYOUT_ID=${payoutID}`,
                        type: "GET",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        dataType: "json",
                        success: function (data) {
                          // Update the global model with the fetched cost center data
                          that.globalModel.LoadCostCenterViewSummaryList_btp =
                            data.data.filter((o) => o.EXPENSE_COST_CENTER);
                          that.globalModel.LoadCostCenterViewSummaryList_btp_revenue =
                            data.data.filter((o) => o.REVENUE_COST_CENTER);
                          that.globalModel.LoadCostCenterViewSummaryList_btp_WBS =
                            data.data.filter((o) => o.EXPENSE_COST_CENTER);
                        },
                        error: function (e) {
                          console.log("error", e);
                        },
                      });

                      jQuery.ajax({
                        type: "GET",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        contentType: "application/json",
                        url:
                          that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutID}`,
                        dataType: "json",
                        async: true,
                        success: function (data) {
                          // Format date fields in the fetched data
                          data.data.forEach((element) => {
                            if (element.BEGIN_DATE) {
                              var date = element.BEGIN_DATE.toString();
                              var dataArray = date.split("-");
                              var format =
                                dataArray[1] +
                                "/" +
                                dataArray[2] +
                                "/" +
                                dataArray[0];
                              element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                              element.BEGIN_DATE_FORMAT = "";
                            }

                            if (element.END_DATE) {
                              var date = element.END_DATE.toString();
                              var dataArray = date.split("-");
                              var format =
                                dataArray[1] +
                                "/" +
                                dataArray[2] +
                                "/" +
                                dataArray[0];
                              element.END_DATE_FORMAT = format.toString();
                            } else {
                              element.END_DATE_FORMAT = "";
                            }

                            if (element.CREATED_DATE) {
                              var date = element.CREATED_DATE.toString();
                              var dataArray = date.split("");
                              var format =
                                dataArray[5] +
                                "" +
                                dataArray[6] +
                                "" +
                                dataArray[4] +
                                "" +
                                dataArray[8] +
                                "" +
                                dataArray[9] +
                                "" +
                                dataArray[7] +
                                "" +
                                dataArray[0] +
                                "" +
                                dataArray[1] +
                                "" +
                                dataArray[2] +
                                "" +
                                dataArray[3] +
                                "" +
                                dataArray[10] +
                                "" +
                                dataArray[11] +
                                "" +
                                dataArray[12] +
                                "" +
                                dataArray[13] +
                                "" +
                                dataArray[14] +
                                "" +
                                dataArray[15] +
                                "" +
                                dataArray[16] +
                                "" +
                                dataArray[17] +
                                "" +
                                dataArray[18];
                              element.CREATED_DATE_FORMAT = format.toString();
                            } else {
                              element.CREATED_DATE_FORMAT = "";
                            }
                            if (element.UPDATED_DATE) {
                              var date = element.UPDATED_DATE.toString();
                              var dataArray = date.split("");
                              var format =
                                dataArray[5] +
                                "" +
                                dataArray[6] +
                                "" +
                                dataArray[4] +
                                "" +
                                dataArray[8] +
                                "" +
                                dataArray[9] +
                                "" +
                                dataArray[7] +
                                "" +
                                dataArray[0] +
                                "" +
                                dataArray[1] +
                                "" +
                                dataArray[2] +
                                "" +
                                dataArray[3] +
                                "" +
                                dataArray[10] +
                                "" +
                                dataArray[11] +
                                "" +
                                dataArray[12] +
                                "" +
                                dataArray[13] +
                                "" +
                                dataArray[14] +
                                "" +
                                dataArray[15] +
                                "" +
                                dataArray[16] +
                                "" +
                                dataArray[17] +
                                "" +
                                dataArray[18];
                              element.UPDATED_DATE_FORMAT = format.toString();
                            } else {
                              element.UPDATED_DATE_FORMAT = "";
                            }
                          });

                          // Access the data directly from oModelPayout
                          var payoutData = data.data[0];
                          // Create an object with additional payout details
                          that.summarydata = {
                            payoutID: payoutData.PAYOUT_ID,
                            venture: payoutData.EXPENSE_VENTURE,
                            expventure: payoutData.EXPENSE_VENTURE,
                            revenueventure: payoutData.REVENUE_VENTURE,
                            expventurename:
                              payoutData.EXPENSE_VENTURE_DESCRIPTION,
                            revenueventurename:
                              payoutData.REVENUE_VENTURE_DESCRIPTION,
                            companyCode: payoutData.COMPANY_CODE,
                            companyCodename:
                              payoutData.COMPANY_CODE_DESCRIPTION,
                            status: payoutData.STATUS,
                            payoutType: payoutData.PAYOUT_TYPE,
                            bdate: payoutData.BEGIN_DATE_FORMAT,
                            edate: payoutData.END_DATE_FORMAT,
                            comments: payoutData.COMMENTS,
                          };
                          // Update global model with additional payout details
                          that.globalModel.payoutviewsummary = that.summarydata;
                          // that.getView().getModel("oModel").refresh();
                        },
                        error: function (e) {
                          console.log("error", e);
                        },
                      });

                      jQuery.ajax({
                        type: "GET",
                        contentType: "application/json",
                        url:
                          that.URL +
                          `/monprojoindisplaytreenew_re?A.PAYOUT_ID=${payoutID}`,
                        dataType: "json",
                        headers: {
                          auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                        },
                        success: function (data) {
                          that.globalModel.monthlylen = data.data.length;
                        },
                        error: function (e) {},
                      });

                      // Fetch JOA details
                      BusyIndicator.show(0);
                      setTimeout(function () {
                        BusyIndicator.hide();

                        jQuery.ajax({
                          type: "GET",
                          headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                          },
                          contentType: "application/json",
                          url:
                            that.URL +
                            `/additional_fields_filter?PAYOUT_ID=${payoutID}`,
                          dataType: "json",
                          async: false,
                          success: function (data) {
                            that.globalModel.additionalfields = data.data[0];
                          },
                          error: function (e) {},
                        });
                      });
                      
      },

    openQuickView: function (oEvent, oModel) {
        var oButton = oEvent.getSource(),
            oView = this.getView();
        
        if (!this._pQuickView) {
            this._pQuickView = Fragment.load({
                id: oView.getId(),
                name: "payoutdev.fragments.Recalculationprocessmessage",
                controller: this
            }).then(function (oQuickView) {
                oView.addDependent(oQuickView);
                return oQuickView;
            });
        }
        this._pQuickView.then(function (oQuickView){
            oQuickView.openBy(oButton);
            oQuickView.setModel(oModel);
            console.log("oModel", oModel);
            
        });
    },

      onCancelDate: function(){
        this.byId("recalculation_effectivedate").destroy();
    this.pErrorLogPopover = undefined;
      },

      onCloseProvisionGroupID: function(){
        this.byId("recalculation_provision_group").destroy();
        this.pErrorLogPopover = undefined;
      },

      onSelectProvisionGroupTable: function(oEvent){
        let that=this;
// Check if the loaded provision data is not empty.
if (oEvent) {
    // Create an object with selected provision details and update the global model.
    let data = {
        provisionid: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().PROVISION_GROUP_ID,
        provisiondesc: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().PROVISION_GROUP_DESCRIPTION,
        carriedintrest: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().CARRIED_INTERST,
        status: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().STATUS_CODE,
        startdate: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().START_DATE,
        enddate: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().END_DATE,
        type: oEvent.getSource().getBindingContext("oModelProvisionGroupTableData").getObject().PROVISION_TYPE
    }
    // Storing in global model
    that.globalModel.selectedprovision = data;
    // console.log("data", that.globalModel.PayoutAddStatus);
    that.provisionid = data.provisionid
    that.carriedintrest = data.carriedintrest;
    that.startdate = data.startdate;
    that.enddate = data.enddate
    // that.byId("startdate").setValue(data.startdate)
}
      },

      onEditProvisionGroupProvision: function () {
        var that = this;

        if (that.provisionid) {
        // Check conditions for allowing editing
                 
                        var oView = that.getView();
                        // Check if the popover has been loaded
                        if (!that.pErrorLogPopoverr) {
                            // Load the popover as a fragment
                            that.pErrorLogPopoverr = Fragment.load({
                                id: oView.getId(),
                                name: "payoutdev.view.recalculation_editprovisiongroup",
                                controller: that
                            }).then(function (oDialogg) {
                                that.byId("startdate").setValue(that.startdate);
                                that.byId("enddate").setValue(that.enddate)
                                // Create JavaScript Date objects for min and max dates
var oMinDate = new Date(that.startdate); // Example: January 1, 2023
var oMaxDate = new Date(that.enddate); // Example: December 31, 2024

// Set minDate and maxDate for the DatePickers
that.byId("startdate").setMinDate(oMinDate);
that.byId("startdate").setMaxDate(oMaxDate);
that.byId("enddate").setMinDate(oMinDate);
that.byId("enddate").setMaxDate(oMaxDate);
                                // Add the loaded popover as a dependent to the view
                                oView.addDependent(oDialogg);
                                return oDialogg;
                            });
                        }
        
                        // Open the popover
                        that.pErrorLogPopoverr.then(function (oDialogg) {
                            oDialogg.open();

                            // if (that.carriedintrest == 0) {
                            //     that.byId("CarriedInterestedit").setVisible(false);
                            // } else {
                            //     that.byId("CarriedInterestedit").setVisible(true);
                            // }
                        });
               
        } else {
                MessageBox.warning("Please select the line item which we want to edit")
            }
    },

    onCloseProvisionEdit: function(){
        this.byId("recalculation_provision_group_edit").destroy();
        this.pErrorLogPopover = undefined;
    },

    onSaveProvisionEdit: function(){
        var that = this;

            // Get translated texts from resource bundle
            var sTextUpdateConfirm = that.oResourceBundle.getText("UpdateConfirm");
            var sTextUpdatedConfirm = that.oResourceBundle.getText("ProvisionUpdated");
            var sTextRequiredfieldnotempty = that.oResourceBundle.getText("Requiredfieldnotempty");

            // Get necessary input values
            var PayoutID = that.payoutids;
            var CarriedInterest = that.byId("CarriedInterestedit").getValue();
            var PROVISION_GROUP_ID= that.byId("txtProvisionGroupID").getValue();
            var PROVISION_GROUP_DESCRIPTION= that.byId("txtProvisionGroupDesc").getValue();
            var STATUS_CODE= that.byId("payoutstatusedit").getSelectedKey();
            var BEGIN_DATE = this.byId("startdate").getValue();
            // var dataArray = BEGIN_DATE.split('-');
            // var START_DATE = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];
            var END_DATE = this.byId("enddate").getValue();
            // var dataArray = END_DATE.split('-');
            // var END_DATE = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];

            const maxLength = 10;
    if (CarriedInterest.length > maxLength) {
        CarriedInterest = CarriedInterest.slice(0, maxLength); // Trim to maxLength characters
    } else {
        CarriedInterest = CarriedInterest.padEnd(maxLength, '0'); // Pad with '0's if shorter than maxLength
    }
    if (CarriedInterest == 1000000000) {
        // Convert CarriedInterest to a numerical value
var CarriedInterestNum = (CarriedInterest / 1000000000).toFixed(8);
    } else if (CarriedInterest < 100000000){
        var CarriedInterestNum = CarriedInterest;
    } if (CarriedInterest > 100000000 || CarriedInterest > 1.00000000){
        //MessageBox.error("Please enter a value less than or equal to 1.00000000 in the Carried Interest")
        var CarriedInterestNum= ""
    }
    if (BEGIN_DATE < END_DATE) {
        
    
    if (CarriedInterestNum !== "") {
            // Prepare data for the request
            let formData = {
                requestBody: {
                    PROVISION_GROUP_ID: PROVISION_GROUP_ID,
                    PROVISION_GROUP_DESCRIPTION: PROVISION_GROUP_DESCRIPTION,
                    STATUS_CODE: STATUS_CODE,
                    CARRIED_INTERST: CarriedInterestNum ? CarriedInterestNum : 0,
                    START_DATE: BEGIN_DATE,
                    END_DATE: END_DATE
                }
            };

           
            if (PROVISION_GROUP_DESCRIPTION == "" || STATUS_CODE == "" || BEGIN_DATE == "" || END_DATE == "") {
                MessageBox.warning(sTextRequiredfieldnotempty);
            } else {
            // Show confirmation dialog
            sap.m.MessageBox.show("These changes will cause a recalculation process for the Provision Group selection for all periods. This will require updating the Provision Group data. Do you wish to continue ?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        // Make AJAX call for updating provision details
                        $.ajax({
                            url: that.URL + "/provisionupdate?PAYOUT_ID=" + PayoutID + "&PROVISION_GROUP_ID=" + PROVISION_GROUP_ID,
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                // Trigger the function to load payout provision group ID after successful update
                                that.onLoadPayoutProvisionGroupID();
                                // Show success message
                                MessageToast.show(sTextUpdatedConfirm);
                               that.byId("recalculation_provision_group_edit").destroy();
        that.pErrorLogPopover = undefined;
                            },
                            error: function (e) {
                            }
                        });
                    }
                });
            }
        } else {
                MessageBox.error("Please enter a value less than or equal to 1.00000000 in the Carried Interest")
                        } 
              } else {
                MessageBox.error("The begin date cannot be later than the end date.")
    }     
        
    },

    onselectedReasons: function(){
        let that = this;
        
        let responsedata = {
            "PAYOUT_ID": that.payoutids,
            "REASON": that.reason,
            "MONTH": that.globalModel.month
        }
        let inidata = JSON.stringify(responsedata)
        BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
        $.ajax({
            url: that.URL + "/recalinitproc",
            type: 'POST',
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            async: false,
            contentType: "application/json",
            data: inidata,
            success: function (response) {
                console.log("response", response);
            },
            error: function (e) {
                console.log("e.res", e.responseText);
            }
        });
    });
    },
      
    onLoadPayoutProvisionGroupID: function () {
        // Reference to the current execution context.
        var that = this;
    
        // Get resource bundle texts.
        var sTextACT = that.oResourceBundle.getText("ACT");
        var sTextActive = that.oResourceBundle.getText("Active");
        var sTextINACT = that.oResourceBundle.getText("INACT");
        var sTextInactive = that.oResourceBundle.getText("Inactive");
        var sTextPEND = that.oResourceBundle.getText("PEND");
        var sTextPendingReview = that.oResourceBundle.getText("PendingReview");
        var sTextPO = that.oResourceBundle.getText("PO");
        var sTextPaidOut = that.oResourceBundle.getText("PaidOut");
        // Get the payout ID from the UI.
        var payoutId = that.payoutids;
    
        // Make an AJAX GET request to retrieve provision group data.
        jQuery.ajax({
            type: "GET",
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: "application/json",
            url: that.URL + `/provisiondisplay?PAYOUT_ID=${payoutId}`,
            dataType: "json",
            success: function (data) {
                
                // Process each element in the data.
                data.data.forEach(element => {
                    // Set a 'checked' property and format date values.
                    element.checked = false
                    if (element.PROVISION_GROUP_ID == 1) {
                        element.checked = true
                    }
                    if (element.START_DATE) {
                        var date = element.START_DATE.toString();
                        var dataArray = date.split('-');
                        var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                        element.START_DATE_FORMAT = format.toString();
                    } else {
                        element.START_DATE_FORMAT = '';
                    }
                    if (element.END_DATE) {
                        var date = element.END_DATE.toString();
                        var dataArray = date.split('-');
                        var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
                        element.END_DATE_FORMAT = format.toString();
                    } else {
                        element.END_DATE_FORMAT = '';
                    }
                });

                // Map STATUS_CODE values to localized text.
                data.data.map(element => {
                    if (element.STATUS_CODE === sTextACT) {
                        element.STATUS_CODE = sTextActive;
                    } else if (element.STATUS_CODE === sTextINACT) {
                        element.STATUS_CODE = sTextInactive;
                    } else if (element.STATUS_CODE === sTextPEND) {
                        element.STATUS_CODE = sTextPendingReview;
                    } else if (element.STATUS_CODE === sTextPO) {
                        element.STATUS_CODE = sTextPaidOut;
                    }
                });

                
            // Create a model for the provision group table data.
                var oModelProvisionGroupTableData = new JSONModel(data);
                oModelProvisionGroupTableData.setSizeLimit(500);
                that.getView().setModel(oModelProvisionGroupTableData, "oModelProvisionGroupTableData");
            
            },
            error: function (e) {
                console.log("error", e);
            }
        });

        // Refresh the main model.
        that.getView().getModel("oModel").refresh();
    },

    onRefresh: function(){
this.onLoadStatuslist();
    },

    onDialogNextButton: function () {
        // this.getView().byId("finish").focus();
        // this.getView().byId("next").setEnabled(false);
        this._iSelectedStepIndex = this._oWizard.getSteps().indexOf(this._oWizard._getCurrentStepInstance());//this._oWizard.getSteps().indexOf(this._oSelectedStep);
        var oNextStep = this._oWizard.getSteps()[this._iSelectedStepIndex + 1];
     
        if (this._oSelectedStep && !this._oSelectedStep.bLast) {
            this._oWizard.goToStep(oNextStep, true);
        } else {
            this._oWizard.nextStep();
        }
        // setTimeout(()=> {
        //     this.getView().byId("finish").setEnabled(true);
        // },1000);    
        this._iSelectedStepIndex++;
        this._oSelectedStep = oNextStep;
        // this.getView().byId("final").setVisible(true);
    },

    /**
 * Collapses all nodes in the final recap tree table.
 *
 * @function
 * @private
 */
CollapseAll: function () {
    var oTreeTable = this.byId("finalrecap");
    oTreeTable.collapseAll();
},

/**
 * Expands all nodes in the final recap tree table to level 2.
 *
 * @function
 * @private
 */
ExpandAll: function () {
    var oTreeTable = this.byId("finalrecap");
    oTreeTable.expandToLevel(2);
},

            /**
 * Handles the selection event triggered by the user.
 *
 * @param {sap.ui.base.Event} oEvent The event object
 * @function
 * @private
 */
onSelection: function (oEvent) {
    // Store the reference to the current context
    var that = this;

    // Get the selected payout ID
    let payout = oEvent.getSource().getBindingContext("oModelFinalRecap").getObject().PAYOUT_ID;
    let period = oEvent.getSource().getBindingContext("oModelFinalRecap").getObject().PERIOD;
    // Split the input date by the hyphen
    const [month, year] = period.split('-');
    // Concatenate year and month in the desired format
    const formattedDate= `${year}${month}`;
    // Show busy indicator to indicate loading
    BusyIndicator.show(0);
    setTimeout(function () {
        // Hide busy indicator after a short delay
        BusyIndicator.hide();
        // Send AJAX request to fetch hierarchy data
        jQuery.ajax({
            type: "GET",
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: "application/json",
            url: that.URL + `/recalfinalrecapitm?PAYOUT_ID=${payout}&MONTH=${formattedDate}`,
            dataType: "json",
            async: false,
            success: function (data) {
                // Store fetched data in the global model
                that.globalModel.PayoutTableData = data;
                // Flatten the hierarchy and prepare for display

                if (data.data.length === 0) {
                    that.byId("notefinal").setVisible(true);
                    that.byId("exportfinal").setEnabled(false);
                } else {
                    that.byId("notefinal").setVisible(false);
                    that.byId("exportfinal").setEnabled(true);
                }

                var arr1 = [];
                that.globalModel.PayoutTableData.data.forEach(element1 => {
                    element1.TREE1.forEach(element => {
                        arr1.push(element);
                    });
                });
                arr1.forEach(element1 => {
                    element1.TREE2.forEach(element => {
                        if (element.DOCUMENT_POSTING_DATE) {
                            // Format document posting date
                            var date = element.DOCUMENT_POSTING_DATE.toString();
                            var dataArray = date.split('');
                            var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                            element.DOCUMENT_POSTING_DATE_FORMAT = format.toString();
                        } else {
                            element.DOCUMENT_POSTING_DATE_FORMAT = '';
                        }
                    });
                });

                // Set the model with the fetched data
                var oModelSelectTableData = new JSONModel(data);
                oModelSelectTableData.setSizeLimit(500);
                that.getView().setModel(oModelSelectTableData, "oModelSelectTableData");

                that.ExpandAll();
            },
            error: function (e) {
                // Handle error in case of failed request
                MessageBox.error("Internal Server Error");
            },
        });
    });
},

        /**
 * Handles the final recap process.
 * Sets visibility for 'Inquiry', 'Finish', and 'Next' buttons.
 * 
 * @function
 * @private
 */
finalrecap: function () {
    var processId = this.getView().byId("idprocessID").getValue();
    this.processId = processId;
    this.byId("idprocessidfinal").setValue(processId);
    var that = this;
    BusyIndicator.show(0);
    setTimeout(function () {
        BusyIndicator.hide();
    jQuery.ajax({
        type: "GET",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        url: that.URL + `/recalfinalrecaphdr?PAYOUT_ID=${that.payoutids}`,
        // url: that.URL + `/recalfinalrecaphdr?PAYOUT_ID=0008855`,
        dataType: "json",
        async: false,
        success: function (data) {
            var oModelFinalRecap = new JSONModel(data);
            oModelFinalRecap.setSizeLimit(500);
            that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
           that.finalrecap = data.data;
           if (that.finalrecap.length !== 0) {
            that.byId("notefinal").setVisible(true);
            that.byId("exportfinal").setEnabled(false);
        } else {
            that.byId("notefinal").setVisible(false);
            that.byId("exportfinal").setEnabled(true);
        }
        },
        error: function (e) {
            console.log("error: ", e);
        },
    });
});
    // this.getView().byId("next").setVisible(false);
    this.getView().byId("finish").setVisible(true);
    this.getView().byId("cancelfinal").setVisible(true);
},

discardProgress: function () {
    // Discard progress for a specific step (replace "ProductTypeStep" with the ID of the step)
    this._oWizard.discardProgress(this.byId("ProductTypeStep"));

    // Recursive function to clear content of wizard steps
    var clearContent = function (aContent) {
        for (var i = 0; i < aContent.length; i++) {
            if (aContent[i].setValue) {
                // Clear value if it's a control with a setValue method
                aContent[i].setValue("");
            }

            if (aContent[i].getContent) {
                // If it's a container control, recursively clear its content
                clearContent(aContent[i].getContent());
            }
        }
    };

    // Clear content of all steps in the wizard
    clearContent(this._oWizard.getSteps());
},

_handleMessageBoxOpen: function (sMessage, sMessageBoxType) {
    var that = this;
    MessageBox[sMessageBoxType](sMessage, {
        actions: [MessageBox.Action.YES, MessageBox.Action.NO],
        onClose: function (oAction) {
            // Perform actions based on user's choice
            if (oAction === MessageBox.Action.YES) {
                // Discard wizard progress
                this._oWizard.discardProgress(this._oWizard.getSteps()[0]);
                // Make adjustments to UI elements
                this.getView().byId("finish").setVisible(false);
                this.getView().byId("cancelfinal").setVisible(false);
                // this.getView().byId("next").setVisible(false);
                
                // Reinitialize the controller
                this.onInit();
            this.onLoadrecalfinish();
                // Clear and reset models
                let data = [];
                var oModelFinalRecap = new JSONModel(data);
                this.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
                var oModelSelectTableData = new JSONModel(data);
                this.getView().setModel(oModelSelectTableData, "oModelSelectTableData");
                var oModelPayoutMonth = new JSONModel(data);
                    this.getView().setModel(oModelPayoutMonth, "oModelPayoutMonth");
            }
        }.bind(this)
    });
},

handleWizardCancel: function () {
    // Open a warning message box to confirm cancellation
    this._handleMessageBoxOpen("Are you sure you want to cancel your report?", "warning");
},

handleWizardSubmit: function(){
    var that = this;
    // Show confirmation message box for saving data
    sap.m.MessageBox.show(
        "Do you want to save the data?",
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
    if (that.reason == "Effective Date Correction") {
        that.baseUrl = that.URL + `/getmonprosavedaterange?PAYOUT_ID=${that.payoutids}`
    } else if (that.reason == "Provision Group Correction"){
        that.baseUrl = that.URL + `/getmonprosavedaterangeprovision?PAYOUT_ID=${that.payoutids}`
    }
    BusyIndicator.show(0);
    setTimeout(function () {
        BusyIndicator.hide();
    jQuery.ajax({
        type: "GET",
        headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        },
        contentType: "application/json",
        // url: that.URL + `/getmonprosavedaterange?PAYOUT_ID=${that.payoutids}`,
        url: that.baseUrl,
        dataType: "json",
        async: false,
        success: function (data) {
            let monthyear = data.data[0].MONTH_YEAR
            let responsedata = {
                "PROCESS_ID": that.processId,
                "MONTH_YEAR": data.data[0].MONTH_YEAR,
                "CREATED_BY": that.globalModel.userinfoo,
                "METHOD":"recal",
                "PAYOUT_ID": that.payoutids,
                "MONPRO_HEADERS": that.finalrecap,
            }

           
            let savemonthlyprocessauditlogs= [{
                "CREATED_BY":that.globalModel.userinfoo,
        "REQUEST_MODE":"NEW",
        "DESCRIPTION":`Recalculation Process and Final Recap details have been saved for Process ID ${that.processId}`,
        "OLD_VALUE":"N/A",
        "NEW_VALUE":that.processId
            }
        ]
            $.ajax({
                url: that.URL + "/monprohdraddnew",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(responsedata),
                success: function (response) {
                    MessageBox.success("Data recalculated and saved successfully");
                    // Discard wizard progress
                    that._oWizard.discardProgress(that._oWizard.getSteps()[0]);
                // Make adjustments to UI elements
                that.getView().byId("finish").setVisible(false);
                that.getView().byId("cancelfinal").setVisible(false);
            //     that.byId("GetReason").setSelectedKey("");
            //     that.byId("GetReason").setValueState("Warning");
            // that.byId("GetReason").setValueStateText("Please select the Reason");
                // this.getView().byId("next").setVisible(false);
                
                // Reinitialize the controller
                that.onInit();
                // Clear and reset models
                let data = [];
                var oModelFinalRecap = new JSONModel(data);
                that.getView().setModel(oModelFinalRecap, "oModelFinalRecap");
                var oModelSelectTableData = new JSONModel(data);
                that.getView().setModel(oModelSelectTableData, "oModelSelectTableData");
                that.globalModel.recalnav=false
                that.globalModel.processId = that.processId;
                // // Navigate to the next page
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                // var sNextLayout = 'OneColumn';
                // oRouter.navTo("RouteMonthlyProcessDisplay", { layout: sNextLayout });

                 // var accountingdate = "08/2024 - 11/2024"
            let accountingdate = monthyear
            var date = accountingdate.toString();
            var dataArray = date.split('-');
            // console.log("dataArray", dataArray);
            let startdate= dataArray[0].split("/");
            let enddate= dataArray[1].split("/");
            
            var startYear = parseInt(startdate[1])
            var startMonth = parseInt(startdate[0])
            var endYear = parseInt(enddate[1])
            var endMonth = parseInt(enddate[0])
        
            var datesInRange = [];
        
            for (var year = startYear; year <= endYear; year++) {
                var monthStart = year === startYear ? startMonth : 1;
                var monthEnd = year === endYear ? endMonth : 12;
        
                for (var month = monthStart; month <= monthEnd; month++) {
                    var formattedMonth = year.toString() + ('0' + month).slice(-2); // Ensure two-digit month
                    datesInRange.push("'" + formattedMonth + "'");
                }
            }
        
            let multidate= datesInRange.join(",");
                    // Remove single quotes
                let resultdate = multidate.replace(/'/g, '');
                if (resultdate == "") {
                    let accountingdate = monthyear
                    var date = accountingdate.toString();
                    var dataArray = date.split('-');
                    let startdate= dataArray[0].split("/");
                    
                    var startYear = parseInt(startdate[1])
                    var startMonth = parseInt(startdate[0])

                    resultdate = startYear.toString() + ('0' + startMonth).slice(-2);
                }
                let pay = that.payoutids.toString();
                let Payload = {
                        "PAYOUT_ID": pay,
                        "INDATE": resultdate
                }
              //  console.log("Payload", Payload);
                $.ajax({
                    url: that.URL + "/payoutstatement",
                    type: 'POST',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    data: JSON.stringify(Payload),
                    contentType: 'application/json; charset=utf-8',
                    dataType: "json",
                    success: function (data) {
                        // console.log("data", data);
            },
            error: function(e){
                console.log("error", e);
            }
        });

let crunpayload ={
    "PAYOUT_ID": pay,
    "MONTH": resultdate
}
$.ajax({
url: that.URL + "/c_run_sac",
type: 'POST',
headers: {
auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
},
data: JSON.stringify(crunpayload),
contentType: "application/json",
dataType: "json",
success: function (data) {
$.ajax({
    url: that.URL + `/updatesacstatement?PAYOUT_ID=${pay}`,
    type: 'GET',
    headers: {
    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    contentType: "application/json",
    dataType: "json",
    success: function (data) {
    },
    error: function(e){
    console.log("error", e);
    }
    });
},
error: function(e){
console.log("error", e);
}
});

$.ajax({
    url: that.URL + `/deleteStatementMailLog?PAYOUT_ID='${that.payoutids}'`,
    type: 'DELETE',
    headers: {
        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
    },
    success: function (response) {
        console.log("response", response);
    },
    error: function (e) {
    }
});

$.ajax({
url: that.URL + "/postAuditLogs",
type: 'POST',
headers: {
auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
},
contentType: 'application/json; charset=utf-8',
dataType: 'json',
data: JSON.stringify(savemonthlyprocessauditlogs),
success: function (response) {
//  console.log("response", response);

},
error: function (e) {
// console.log("e", e);
console.log("e.res", e.responseText);
}
});
                },
                error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                }
            });
        },
        error: function (e) {
            console.log("error: ", e);
        },
    });
});
            }});
},

/**
       * This function handles exporting data from a Final Recap table in a SAPUI5 application.
       *
       * @function
       * @private
       */
ExportFinalrecap: function () {
    // Get a reference to the TreeTable control
    var oTable = this.getView().byId("finalrecap");
    // Get the binding of the TreeTable
    var oBinding = oTable.getBinding();

      // Get all the data from the TreeTable's binding context
      var aData = oBinding.getContexts().map(function (oContext) {
        return oContext.getObject();
      });

      let newData = [];
      aData.forEach((r) => {
        let rowDataJson = {
          Provision_Group_ID: r.PROVISION_GROUP_ID,
          Provision_Group_Description: r.PROVISION_GROUP_DESCRIPTION,
          Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_TOTAL,
          Total: r.PENALTY_TOTAL,
          //Expense__Balance: r.GROSS_EXPENSE,
          Total_Net: r.TOTAL_NET,
          Partner_ID: r.PARTNER_ID,
          Partner_Name: r.PARTNER_DESCRIPTION,
          Gross_Pre_Penality_Sub_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
          // Penalty_Sub_Total: r.PENALTY_SUB_TOTAL,
          Payout_ID: r.PAYOUT_ID,
          Company_Code: r.COMPANY_CODE,
          Venture: r.VENTURE,
          Cost_Center: r.COST_CENTER,
          Provision_Type: r.PROVISION_TYPE,
          WBS: r.WBS,
          WBS_Description: r.WBS_DESCRITPTION,
          Amount: r.AMOUNT,
          Equity_Group_ID: r.EQUITY_GROUP_ID,
          EQ_Share: r.EQSHARE,
          Interest_Type: r.INTEREST_TYPE,
          Owner_Share: r.VALUE,
          Penalty_Percentage: r.PENALTY_PERCENTAGE,
          Owner_Total: r.Calculation,
          Posting_Date_in_the_Document: r.DOCUMENT_POSTING_DATE_FORMAT,
        };
        newData.push(rowDataJson);
      });

      // Create a JSON model with the retrieved data
      var aDataModel = new sap.ui.model.json.JSONModel(newData);

      // Set the model on the view with a name "myData"
      this.getView().setModel(aDataModel, "myData");

      // Get the model from the view
      var myDataModel = this.getView().getModel("myData");

      // Get the data from the model
      var myResultsArray = myDataModel.getProperty("/");

      // Show a confirmation message box
      sap.m.MessageBox.show(
        "Do you want to download the data?",
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
          // If user clicks YES
          if (oAction === sap.m.MessageBox.Action.YES) {
            // Create a new Excel workbook
            var workBook = XLSX.utils.book_new();

            // Convert the data to a worksheet
            var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

            // Append the worksheet to the workbook
            XLSX.utils.book_append_sheet(
              workBook,
              workSheet,
              "Final Recap Details"
            );

            // Define the filename
            var sFilename = "Final Recap Details.xlsx";

            // Download the workbook as a file
            XLSX.writeFile(workBook, sFilename);
          }
        }
      );

      // Exit the function
      return;
  },

    });
});